// ─────────────────────────────────────────────────────────────
// SINCRONIZAÇÃO COM O BANCO DE DADOS
//
// Como funciona, em 4 ideias:
// 1. O celular continua guardando tudo nele (localStorage). Assim o app
//    abre rápido e continua funcionando se a internet piscar.
// 2. Toda mudança (pedido, preço, venda) entra numa FILA e vai para o banco,
//    uma de cada vez. Sem internet, a fila espera e tenta de novo.
// 3. De poucos em poucos segundos o app pergunta ao banco: "mudou algo?"
//    (só uns contadores, bem barato). Se mudou, ele baixa a parte nova.
// 4. Se os dois celulares mexem na MESMA mesa ao mesmo tempo, o banco
//    avisa (conflito) e o app refaz a mudança em cima da versão nova.
//    Assim nenhum pedido se perde.
// ─────────────────────────────────────────────────────────────
import { useCallback, useEffect, useRef, useState } from 'react'
import { AMBIENTES } from '../data/ambientes.js'
import { mesaVazia } from '../data/mesas.js'
import { novoId } from '../utils/id.js'
import { chamarApi, salvarSenha } from '../utils/servidor.js'
import { chaveDoDia, somarDias } from '../utils/tempo.js'
import { lerSalvo, useSalvo } from './useSalvo.js'

const CHAVE_PENDENTE = 'pontocerto:banco-pendente' // o que mudou aqui e ainda não chegou no banco
// Pergunta a cada 5 s logo depois de alguma mudança e a cada 15 s quando está
// tudo parado (e nunca com a tela apagada). Assim cabe com folga no plano
// grátis do banco (500 mil comandos por mês).
const RAPIDO = 5000
const DEVAGAR = 15000
const esperar = (ms) => new Promise((pronto) => setTimeout(pronto, ms))

// Cada mudança ganha um número único ("op") que fica anotado no banco.
// Se a internet cair DEPOIS de o banco salvar, o app tenta de novo, vê o
// número lá e sabe que já foi: assim nada é contado duas vezes.
const jaFeita = (doc, op) => Array.isArray(doc?.ops) && doc.ops.includes(op)
const anotarOp = (doc, op) => ({ ...doc, ops: [...(doc.ops ?? []), op].slice(-30) })

// cada mesa tem um nome no banco: "externa:1", "balcao:3"...
const campoDaMesa = (area, id) => `${area}:${id}`
function lugarDoCampo(campo) {
  const [area, id] = campo.split(':')
  const lugar = AMBIENTES.find((a) => a.id === area)?.lugares.find((l) => l.id === Number(id))
  return lugar ? { area, id: Number(id), lugar } : null
}
// a mesa que veio do banco, sempre completa
const mesaDoBanco = (lugar, mesa) => (mesa && Array.isArray(mesa.pedidos) ? { ...mesaVazia(lugar), ...mesa, id: lugar.id } : mesaVazia(lugar))
const comDia = (conta) => ({ ...conta, dia: chaveDoDia(conta.fechadoEm) })
const diasRecentes = (quantos) => Array.from({ length: quantos }, (_, i) => chaveDoDia(somarDias(Date.now(), -i)))

// pendências que precisam sobreviver se o app for fechado sem internet
function lerPendentes() {
  const p = lerSalvo(CHAVE_PENDENTE) ?? {}
  return { mesas: p.mesas ?? [], cardapio: p.cardapio === true, salvar: p.salvar ?? [], apagar: p.apagar ?? [] }
}

export function useBanco({ mesas, setMesas, cardapio, setCardapio, categorias, setCategorias, fechamentos, setFechamentos }) {
  const [ligado, setLigado] = useSalvo('pontocerto:banco', false, (valor) => valor === true)
  // 'desligado' | 'ok' | 'enviando' | 'sem-internet' | 'erro'
  const [estado, setEstado] = useState(ligado ? 'enviando' : 'desligado')
  const [mensagem, setMensagem] = useState('')

  // os valores mais novos, para as tarefas que rodam depois (fila e perguntas)
  const local = useRef({})
  local.current = { mesas, cardapio, categorias, fechamentos }
  const ligadoAgora = useRef(ligado)
  ligadoAgora.current = ligado

  const banco = useRef({ mesas: {}, cardapio: null, versoes: null }) // o que sabemos que está no banco
  const fila = useRef(Promise.resolve())
  const naFila = useRef(0)
  const ultimaMudanca = useRef(0)
  // pendências em andamento: quantas mudanças de cada mesa ainda estão na fila
  const pendentes = useRef({ mesas: new Map(), cardapio: 0, salvar: new Set(), apagar: [] })

  // guarda as pendências no celular (caso o app feche sem internet)
  function gravarPendentes() {
    const p = pendentes.current
    try {
      localStorage.setItem(
        CHAVE_PENDENTE,
        JSON.stringify({ mesas: [...p.mesas.keys()], cardapio: p.cardapio > 0, salvar: [...p.salvar], apagar: p.apagar }),
      )
    } catch {
      // sem espaço: segue só na memória
    }
  }

  // ── A fila: uma tarefa de cada vez, na ordem ──
  // repetir = true: se cair a internet, espera e tenta de novo (até dar certo)
  const enfileirar = useCallback((tarefa, { repetir = true } = {}) => {
    naFila.current++
    const resultado = fila.current.then(async () => {
      for (let tentativa = 1; ; tentativa++) {
        if (!ligadoAgora.current) return
        try {
          await tarefa()
          if (naFila.current === 1) {
            setEstado('ok')
            setMensagem('')
          }
          return
        } catch (erro) {
          // senha errada ou dado inválido: tentar de novo não resolve
          if (erro.status === 401 || erro.status === 400) {
            setEstado('erro')
            setMensagem(erro.message)
            return
          }
          setEstado('sem-internet')
          setMensagem(erro.message)
          if (!repetir) return
          await esperar(Math.min(15000, 2000 * tentativa))
        }
      }
    })
    fila.current = resultado.catch(() => {}).finally(() => naFila.current--)
    return fila.current
  }, [])

  // Nossa gravação mudou o contador do banco. Se só a NOSSA mudança aconteceu
  // desde a última olhada (contador +1), não precisa baixar de novo.
  function anotarVersao(nome, versao) {
    const vistas = banco.current.versoes
    if (vistas && versao === vistas[nome] + 1) vistas[nome] = versao
  }

  // ── Baixar do banco ──
  async function baixarMesas() {
    const { mesas: remotas, revs } = await chamarApi('/api/mesas')
    const doBanco = {}
    for (const ambiente of AMBIENTES) {
      for (const lugar of ambiente.lugares) {
        const campo = campoDaMesa(ambiente.id, lugar.id)
        doBanco[campo] = { mesa: mesaDoBanco(lugar, remotas[campo]), rev: revs[campo] ?? 0 }
      }
    }
    banco.current.mesas = doBanco
    setMesas((atual) =>
      Object.fromEntries(
        AMBIENTES.map((ambiente) => [
          ambiente.id,
          ambiente.lugares.map((lugar) => {
            const campo = campoDaMesa(ambiente.id, lugar.id)
            // mesa que ainda tem mudança indo para o banco: fica a deste celular
            const daqui = atual[ambiente.id]?.find((m) => m.id === lugar.id)
            return pendentes.current.mesas.has(campo) && daqui ? daqui : doBanco[campo].mesa
          }),
        ]),
      ),
    )
  }

  async function baixarCardapio() {
    const doc = await chamarApi('/api/cardapio')
    if (!Array.isArray(doc.cardapio)) return
    banco.current.cardapio = doc
    if (pendentes.current.cardapio > 0) return // tem mudança nossa indo: espera ela
    setCardapio(doc.cardapio)
    setCategorias(doc.categorias)
  }

  async function baixarVendas(dias) {
    const { dias: porDia } = await chamarApi(`/api/vendas?dias=${dias.join(',')}`)
    const remotas = Object.values(porDia)
      .flat()
      .map(({ dia, ...conta }) => conta)
    const estesDias = new Set(dias)
    setFechamentos((atual) => {
      const apagando = new Set(pendentes.current.apagar.map((a) => a.id))
      // ficam: vendas de outros dias + vendas daqui que ainda não subiram
      const ficam = atual.filter((c) => !estesDias.has(chaveDoDia(c.fechadoEm)) || pendentes.current.salvar.has(c.id))
      const ids = new Set(ficam.map((c) => c.id))
      const novas = remotas.filter((c) => !ids.has(c.id) && !apagando.has(c.id))
      return [...ficam, ...novas].sort((a, b) => a.fechadoEm - b.fechadoEm).slice(-2000)
    })
  }

  // "Mudou algo?" — pergunta os contadores e baixa só o que mudou
  async function verificar() {
    const { versoes } = await chamarApi('/api/sync')
    const vistas = banco.current.versoes ?? {}
    let mudou = false
    if (versoes.mesas !== vistas.mesas) {
      await baixarMesas()
      mudou = true
    }
    if (versoes.cardapio !== vistas.cardapio) {
      await baixarCardapio()
      mudou = true
    }
    if (versoes.vendas !== vistas.vendas) {
      await baixarVendas(diasRecentes(2))
      mudou = true
    }
    banco.current.versoes = versoes
    if (mudou && vistas.mesas !== undefined) ultimaMudanca.current = Date.now()
  }

  // ── Mandar para o banco ──
  // mudar: a mesma função que mudou a mesa aqui (ex.: "soma 1 Brahma")
  const salvarMesa = useCallback((area, id, mudar) => {
    if (!ligadoAgora.current) return
    const campo = campoDaMesa(area, id)
    const { lugar } = lugarDoCampo(campo)
    const p = pendentes.current
    const op = novoId('op')
    p.mesas.set(campo, (p.mesas.get(campo) ?? 0) + 1)
    gravarPendentes()
    ultimaMudanca.current = Date.now()
    setEstado('enviando')

    enfileirar(async () => {
      let salvo = false
      for (let tentativa = 0; tentativa < 6 && !salvo; tentativa++) {
        const base = banco.current.mesas[campo] ?? { mesa: mesaVazia(lugar), rev: 0 }
        if (jaFeita(base.mesa, op)) {
          salvo = true // já tinha chegado no banco
          break
        }
        const nova = anotarOp(mudar(base.mesa), op)
        try {
          const r = await chamarApi('/api/mesas', { metodo: 'POST', corpo: { campo, rev: base.rev, mesa: nova } })
          banco.current.mesas[campo] = { mesa: nova, rev: r.rev }
          anotarVersao('mesas', r.versao)
          salvo = true
        } catch (erro) {
          if (erro.status !== 409) throw erro
          // conflito: o outro celular mudou esta mesa antes. Refaz em cima da dele.
          banco.current.mesas[campo] = { mesa: mesaDoBanco(lugar, erro.dados.mesa), rev: erro.dados.rev }
        }
      }
      if (!salvo) throw new Error('Muita gente mexendo nesta mesa. Tentando de novo…')
      // última mudança desta mesa na fila? então mostra o que ficou no banco
      const restantes = p.mesas.get(campo) - 1
      if (restantes > 0) {
        p.mesas.set(campo, restantes)
      } else {
        p.mesas.delete(campo)
        const final = banco.current.mesas[campo].mesa
        setMesas((atual) => ({ ...atual, [area]: atual[area].map((m) => (m.id === id ? final : m)) }))
      }
      gravarPendentes()
    })
  }, [enfileirar, setMesas])

  // mudar: recebe { cardapio, categorias } e devolve a versão nova
  const salvarCardapio = useCallback((mudar) => {
    if (!ligadoAgora.current) return
    const p = pendentes.current
    const op = novoId('op')
    p.cardapio++
    gravarPendentes()
    ultimaMudanca.current = Date.now()
    setEstado('enviando')

    enfileirar(async () => {
      let salvo = false
      for (let tentativa = 0; tentativa < 6 && !salvo; tentativa++) {
        const base = banco.current.cardapio ?? { ...local.current, rev: 0 }
        if (jaFeita(base, op)) {
          salvo = true
          break
        }
        const novo = anotarOp(mudar({ cardapio: base.cardapio, categorias: base.categorias, ops: base.ops }), op)
        try {
          const r = await chamarApi('/api/cardapio', { metodo: 'POST', corpo: { rev: base.rev, ...novo } })
          banco.current.cardapio = { ...novo, rev: r.rev }
          anotarVersao('cardapio', r.versao)
          salvo = true
        } catch (erro) {
          if (erro.status !== 409) throw erro
          banco.current.cardapio = erro.dados // o outro celular salvou antes: refaz em cima
        }
      }
      if (!salvo) throw new Error('O cardápio está sendo mudado em outro celular. Tentando de novo…')
      p.cardapio--
      if (p.cardapio === 0) {
        setCardapio(banco.current.cardapio.cardapio)
        setCategorias(banco.current.cardapio.categorias)
      }
      gravarPendentes()
    })
  }, [enfileirar, setCardapio, setCategorias])

  const salvarVendas = useCallback((contas) => {
    if (!ligadoAgora.current || contas.length === 0) return
    const p = pendentes.current
    for (const conta of contas) p.salvar.add(conta.id)
    gravarPendentes()
    ultimaMudanca.current = Date.now()
    setEstado('enviando')
    enfileirar(async () => {
      const r = await chamarApi('/api/vendas', { metodo: 'POST', corpo: { salvar: contas.map(comDia) } })
      for (const conta of contas) p.salvar.delete(conta.id)
      anotarVersao('vendas', r.versao)
      gravarPendentes()
    })
  }, [enfileirar])

  const apagarVendas = useCallback((contas) => {
    if (!ligadoAgora.current || contas.length === 0) return
    const p = pendentes.current
    const itens = contas.map((c) => ({ id: c.id, dia: c.dia ?? chaveDoDia(c.fechadoEm) }))
    p.apagar.push(...itens)
    gravarPendentes()
    ultimaMudanca.current = Date.now()
    setEstado('enviando')
    enfileirar(async () => {
      const r = await chamarApi('/api/vendas', { metodo: 'POST', corpo: { apagar: itens } })
      const feitos = new Set(itens.map((i) => i.id))
      p.apagar = p.apagar.filter((a) => !feitos.has(a.id))
      anotarVersao('vendas', r.versao)
      gravarPendentes()
    })
  }, [enfileirar])

  // Tela Admin: ao escolher um dia, baixa as vendas daquele dia
  const carregarDia = useCallback((dia) => {
    if (ligadoAgora.current) enfileirar(() => baixarVendas([chaveDoDia(dia)]), { repetir: false })
  }, [enfileirar])

  // ── Ligado: manda o que ficou pendente, baixa tudo e começa a perguntar ──
  useEffect(() => {
    if (!ligado) return
    let parado = false
    let timer = null
    let perguntando = false

    // 1. o que mudou aqui com o app fechado/sem internet sobe primeiro
    const antigas = lerPendentes()
    pendentes.current = { mesas: new Map(), cardapio: 0, salvar: new Set(), apagar: [] }
    for (const campo of antigas.mesas) {
      const lugar = lugarDoCampo(campo)
      const daqui = lugar && local.current.mesas[lugar.area]?.find((m) => m.id === lugar.id)
      if (daqui) salvarMesa(lugar.area, lugar.id, () => daqui)
    }
    if (antigas.cardapio) {
      const { cardapio: c, categorias: cat } = local.current
      salvarCardapio(() => ({ cardapio: c, categorias: cat }))
    }
    const naoSubiram = local.current.fechamentos.filter((conta) => antigas.salvar.includes(conta.id))
    salvarVendas(naoSubiram)
    if (antigas.apagar.length > 0) apagarVendas(antigas.apagar)

    // 2. baixa tudo do banco (a última semana de vendas)
    enfileirar(async () => {
      const { versoes } = await chamarApi('/api/sync')
      await baixarMesas()
      await baixarCardapio()
      await baixarVendas(diasRecentes(7))
      banco.current.versoes = versoes
    })

    // 3. de poucos em poucos segundos: "mudou algo?" (só com o app na tela)
    async function perguntar() {
      if (parado) return
      if (!perguntando && document.visibilityState === 'visible') {
        perguntando = true
        await enfileirar(verificar, { repetir: false })
        perguntando = false
      }
      const temMovimento = Date.now() - ultimaMudanca.current < 20000
      if (!parado) timer = setTimeout(perguntar, temMovimento ? RAPIDO : DEVAGAR)
    }
    timer = setTimeout(perguntar, RAPIDO)
    // voltou para o app (ou a internet voltou): pergunta na hora
    function voltou() {
      if (document.visibilityState === 'visible' && !perguntando) {
        clearTimeout(timer)
        perguntar()
      }
    }
    document.addEventListener('visibilitychange', voltou)
    window.addEventListener('online', voltou)
    return () => {
      parado = true
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', voltou)
      window.removeEventListener('online', voltou)
    }
  }, [ligado])

  // ── Conectar este celular ──
  // Devolve 'vazio' quando o banco ainda não tem nada (aí o app pergunta
  // se quer mandar os dados DESTE celular para começar).
  async function conectar(senha) {
    salvarSenha(senha)
    const { iniciado } = await chamarApi('/api/sync')
    if (!iniciado) return 'vazio'
    try {
      localStorage.removeItem(CHAVE_PENDENTE) // o banco manda: pendências antigas não valem
    } catch {
      // ok
    }
    banco.current = { mesas: {}, cardapio: null, versoes: null }
    setEstado('enviando')
    setLigado(true)
    return 'ligado'
  }

  // Primeiro celular: manda mesas, cardápio e vendas deste celular para o banco vazio
  async function enviarEsteCelular(dados) {
    const mesasPorCampo = {}
    for (const ambiente of AMBIENTES) {
      for (const mesa of dados.mesas[ambiente.id]) mesasPorCampo[campoDaMesa(ambiente.id, mesa.id)] = mesa
    }
    // 1º as vendas, em pacotes de 200 (para não passar do limite da Vercel).
    // Se a internet cair no meio, dá para tentar de novo sem problema.
    for (let i = 0; i < dados.fechamentos.length; i += 200) {
      await chamarApi('/api/vendas', { metodo: 'POST', corpo: { salvar: dados.fechamentos.slice(i, i + 200).map(comDia) } })
    }
    // 2º mesas e cardápio: isto marca o banco como "iniciado"
    await chamarApi('/api/iniciar', {
      metodo: 'POST',
      corpo: { mesas: mesasPorCampo, cardapio: dados.cardapio, categorias: dados.categorias },
    })
    try {
      localStorage.removeItem(CHAVE_PENDENTE)
    } catch {
      // ok
    }
    banco.current = { mesas: {}, cardapio: null, versoes: null }
    setEstado('enviando')
    setLigado(true)
  }

  function desconectar() {
    setLigado(false)
    setEstado('desligado')
    setMensagem('')
  }

  function sincronizarAgora() {
    if (ligadoAgora.current) enfileirar(verificar, { repetir: false })
  }

  return {
    ligado,
    estado,
    mensagem,
    conectar,
    enviarEsteCelular,
    desconectar,
    sincronizarAgora,
    salvarMesa,
    salvarCardapio,
    salvarVendas,
    apagarVendas,
    carregarDia,
  }
}
