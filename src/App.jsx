import { useEffect, useMemo, useState } from 'react'
import Cabecalho from './components/Cabecalho.jsx'
import Navegacao, { ABAS } from './components/Navegacao.jsx'
import Cena from './components/Cena.jsx'
import ResumoArea from './components/ResumoArea.jsx'
import PainelPedido from './components/PainelPedido.jsx'
import TelaCardapio from './components/TelaCardapio.jsx'
import EditorProduto from './components/EditorProduto.jsx'
import GerenciarCategorias from './components/GerenciarCategorias.jsx'
import TelaAdmin from './components/TelaAdmin.jsx'
import { AMBIENTES } from './data/ambientes.js'
import {
  CARDAPIO_INICIAL,
  CATEGORIAS_INICIAIS,
  juntarCardapioAntigo,
  juntarCategoriasAntigas,
  validarCategoria,
} from './data/cardapio.js'
import { PESSOAS_AO_ABRIR, ajustarMesas, criarMesasDeExemplo, criarMesasVazias } from './data/mesas.js'
import { linhaNova } from './data/pedido.js'
import { lerSalvo, useSalvo } from './hooks/useSalvo.js'
import { useBanco } from './hooks/useBanco.js'
import { useAgora } from './hooks/useAgora.js'
import { arredondar, dinheiro, totalDoPedido } from './utils/dinheiro.js'
import { horaAgora, inicioDoDia, mesmoDia, somarDias } from './utils/tempo.js'
import { vendidosPorProduto } from './data/vendas.js'
import { chaveDaMesa, useCobrancas } from './hooks/useCobrancas.js'
import { nomeDaForma } from './utils/maquininha.js'
import { novoId } from './utils/id.js'

const CHAVE_MESAS_COM_1_PESSOA = 'pontocerto:mesas-com-1-pessoa'
const ehLista = (padrao) => (valor) => (Array.isArray(valor) ? valor : padrao)
const ehListaDeTextos = (padrao) => (valor) =>
  Array.isArray(valor) && valor.length > 0 && valor.every((item) => typeof item === 'string') ? valor : padrao

export default function App() {
  // ── 1. O que o app precisa lembrar (estado) ───────────────────
  const agora = useAgora()
  const [aba, setAba] = useSalvo('pontocerto:aba', 'externa', (v) => (ABAS.some((a) => a.id === v) ? v : 'externa'))
  const [mesas, setMesas] = useSalvo('pontocerto:mesas', criarMesasDeExemplo, ajustarMesas)
  // "-v2" = cardápio de verdade do bar. Na primeira vez, ele junta o que
  // você já tinha criado no cardápio antigo (veja data/cardapio.js).
  const [cardapio, setCardapio] = useSalvo(
    'pontocerto:cardapio-v2',
    () => juntarCardapioAntigo(lerSalvo('pontocerto:cardapio')),
    ehLista(CARDAPIO_INICIAL),
  )
  const [categorias, setCategorias] = useSalvo(
    'pontocerto:categorias-v2',
    () => juntarCategoriasAntigas(lerSalvo('pontocerto:categorias')),
    ehListaDeTextos(CATEGORIAS_INICIAIS),
  )
  const [fechamentos, setFechamentos] = useSalvo('pontocerto:fechamentos', [], ehLista([]))
  const [exemplo, setExemplo] = useSalvo('pontocerto:exemplo', true)
  const [mesaAberta, setMesaAberta] = useState(null) // { area: 'externa', id: 1 }
  const [editando, setEditando] = useState(null) // null | { produto, categoria }
  const [vendoCategorias, setVendoCategorias] = useState(false)
  const [aviso, setAviso] = useState(null) // { texto, id, acao? } — acao é o botão "Desfazer"

  // Banco de dados: quando ligado, as mesas, o cardápio e as vendas
  // ficam iguais em todos os celulares (veja hooks/useBanco.js)
  const banco = useBanco({ mesas, setMesas, cardapio, setCardapio, categorias, setCategorias, fechamentos, setFechamentos })

  // O "caixa": espera os pagamentos da maquininha, mesmo com a janela da mesa fechada
  const caixa = useCobrancas({
    aoPagar: (c) =>
      pagar({ area: c.area, lugar: c.lugar, linhas: c.linhas, total: c.total, taxa: c.taxa, forma: c.forma, cobrancaId: c.id }),
    aoFalhar: (c, mensagem) =>
      avisar(`${c.nome}: ${mensagem}`, { rotulo: 'Abrir', fazer: () => setMesaAberta({ area: c.area, id: c.lugar }) }),
  })
  // mesas com cobrança indo ou esperando na maquininha (para o mapa mostrar)
  const naMaquininha = new Set(
    caixa.cobrancas.filter((c) => c.fase === 'enviando' || c.fase === 'esperando').map((c) => c.chave),
  )

  // ── 2. Valores calculados a partir do estado ──────────────────
  const ambiente = AMBIENTES.find((a) => a.id === aba)
  const ocupadasPorArea = Object.fromEntries(
    AMBIENTES.map((a) => [a.id, mesas[a.id].filter((mesa) => mesa.pedidos.length > 0).length]),
  )
  const algumaAberta = Object.values(ocupadasPorArea).some((n) => n > 0)
  const contasDeHoje = fechamentos.filter((conta) => mesmoDia(conta.fechadoEm, agora))
  const fechadoHoje = contasDeHoje.reduce((soma, conta) => soma + conta.total, 0)

  // Quanto cada produto vendeu nos últimos 7 dias (hoje e os 6 dias antes).
  // É a mesma semana que o banco baixa, então os dois celulares veem os mesmos "Mais vendidos".
  // useMemo: só refaz a conta quando chega venda nova ou muda o dia.
  const inicioDaSemana = inicioDoDia(somarDias(agora, -6))
  const vendidosNaSemana = useMemo(
    () => vendidosPorProduto(fechamentos.filter((conta) => new Date(conta.fechadoEm).getTime() >= inicioDaSemana)),
    [fechamentos, inicioDaSemana],
  )

  // O exemplo acaba sozinho quando todas as mesas forem fechadas
  // (ou quando o celular liga no banco: aí as mesas são as de verdade)
  useEffect(() => {
    if (exemplo && (!algumaAberta || banco.ligado)) setExemplo(false)
  }, [exemplo, algumaAberta, banco.ligado, setExemplo])

  // O aviso (toast) some depois de alguns segundos.
  // Com botão (ex.: "Desfazer") ele fica mais tempo, para dar tempo de tocar.
  useEffect(() => {
    if (!aviso) return
    const timer = setTimeout(() => setAviso(null), aviso.acao ? 6000 : 2600)
    return () => clearTimeout(timer)
  }, [aviso])

  // Uma vez só em cada celular (dez/2026): a mesa passou a começar com 1 pessoa.
  // As mesas que já estavam livres guardavam o número antigo (o de cadeiras),
  // então aqui elas voltam para 1. Mesa com pedido não muda.
  useEffect(() => {
    if (lerSalvo(CHAVE_MESAS_COM_1_PESSOA)) return
    for (const area of Object.keys(mesas)) {
      for (const mesa of mesas[area]) {
        if (mesa.pedidos.length === 0 && mesa.pessoas !== PESSOAS_AO_ABRIR) {
          // a mesma conta vai para o banco: lá ela também só mexe se a mesa estiver livre
          mudarMesa(area, mesa.id, (m) => (m.pedidos.length === 0 ? { ...m, pessoas: PESSOAS_AO_ABRIR } : m))
        }
      }
    }
    try {
      localStorage.setItem(CHAVE_MESAS_COM_1_PESSOA, 'true')
    } catch {
      // sem acesso ao localStorage: tenta de novo na próxima vez
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- roda só quando o app abre
  }, [])

  const avisar = (texto, acao) => setAviso({ texto, acao, id: Date.now() })

  // ── 3. Ações das mesas ────────────────────────────────────────
  // Muda só UMA mesa e mantém o resto igual.
  // "mudar" é uma função: recebe a mesa e devolve a mesa nova.
  // Com o banco ligado, a MESMA função vai para o banco.
  function mudarMesa(area, id, mudar) {
    setMesas((atual) => ({
      ...atual,
      [area]: atual[area].map((mesa) => (mesa.id === id ? mudar(mesa) : mesa)),
    }))
    banco.salvarMesa(area, id, mudar)
  }

  function adicionarProduto(produto) {
    const { area, id } = mesaAberta
    const nova = linhaNova(produto) // o "Prato do dia" já vem com o almoço de hoje
    mudarMesa(area, id, (mesa) => {
      // se já tem esse item igualzinho (mesmo nome, preço e desenho), só soma 1
      const igual = mesa.pedidos.find(
        (l) => l.produtoId === nova.produtoId && l.nome === nova.nome && l.preco === nova.preco && l.sprite === nova.sprite,
      )
      const pedidos = igual
        ? mesa.pedidos.map((l) => (l === igual ? { ...l, qtd: l.qtd + 1 } : l))
        : [...mesa.pedidos, nova]
      return { ...mesa, pedidos, abertaEm: mesa.abertaEm ?? Date.now() }
    })
  }

  // Valor avulso: um item com descrição e preço escolhidos na hora
  // (ex.: "meia porção de fritas", R$ 9,00)
  function adicionarAvulso({ nome, preco }) {
    const { area, id } = mesaAberta
    const linha = { id: novoId('linha'), produtoId: 'avulso', nome, sprite: 'avulso', precoOriginal: preco, preco, qtd: 1 }
    mudarMesa(area, id, (mesa) => ({ ...mesa, pedidos: [...mesa.pedidos, linha], abertaEm: mesa.abertaEm ?? Date.now() }))
    avisar(`Adicionado: ${nome} · ${dinheiro(preco)}`)
  }

  function mudarQuantidade(linhaId, diferenca) {
    const { area, id } = mesaAberta
    mudarMesa(area, id, (mesa) => {
      const pedidos = mesa.pedidos
        .map((l) => (l.id === linhaId ? { ...l, qtd: l.qtd + diferenca } : l))
        .filter((l) => l.qtd > 0)
      return { ...mesa, pedidos, abertaEm: pedidos.length > 0 ? mesa.abertaEm : null }
    })
  }

  function mudarPreco(linhaId, preco) {
    const { area, id } = mesaAberta
    mudarMesa(area, id, (mesa) => ({
      ...mesa,
      pedidos: mesa.pedidos.map((l) => (l.id === linhaId ? { ...l, preco } : l)),
    }))
  }

  function mudarPessoas(diferenca) {
    const { area, id } = mesaAberta
    mudarMesa(area, id, (mesa) => ({ ...mesa, pessoas: Math.min(12, Math.max(1, mesa.pessoas + diferenca)) }))
  }

  // Fecha a conta de uma mesa. Recebe a mesa (area + lugar) porque a maquininha pode
  // terminar de cobrar quando você já está em outra mesa.
  // linhas = os itens que foram pagos (na maquininha: como estavam na hora de cobrar)
  function pagar({ area, lugar, linhas, total, taxa, forma, cobrancaId }) {
    const amb = AMBIENTES.find((a) => a.id === area)
    // a conta fechada guarda os itens: é assim que a tela Admin sabe o que mais vendeu
    const itens = linhas.map((linha) => ({
      produtoId: linha.produtoId,
      nome: linha.nome,
      sprite: linha.sprite,
      preco: linha.preco,
      qtd: linha.qtd,
    }))
    const conta = {
      // com cobrança, o id vem dela: a mesma cobrança nunca vira duas vendas
      id: cobrancaId ? `conta-${String(cobrancaId).replace(/[^\w-]/g, '')}`.slice(0, 80) : novoId('conta'),
      area,
      lugar,
      itens,
      subtotal: arredondar(totalDoPedido(itens)),
      taxa: arredondar(taxa),
      total: arredondar(total),
      forma: forma ?? null, // credito, debito, pix ou dinheiro
      cobrancaId: cobrancaId ?? null, // id da cobrança no Mercado Pago (se foi na maquininha)
      fechadoEm: Date.now(),
    }
    // guarda as últimas 2000 contas (mais de um mês de bar)
    setFechamentos((lista) => (lista.some((c) => c.id === conta.id) ? lista : [...lista, conta].slice(-2000)))
    banco.salvarVendas([conta])
    // Tira da mesa só o que foi pago. O que entrou depois da cobrança
    // (ou que o outro celular pôs nesse meio tempo) continua na mesa.
    const pagas = new Map(linhas.map((linha) => [linha.id, linha.qtd]))
    mudarMesa(area, lugar, (atual) => {
      const restantes = atual.pedidos
        .map((linha) => (pagas.has(linha.id) ? { ...linha, qtd: linha.qtd - pagas.get(linha.id) } : linha))
        .filter((linha) => linha.qtd > 0)
      if (restantes.length > 0) return { ...atual, pedidos: restantes }
      return { ...atual, pedidos: [], abertaEm: null, pessoas: PESSOAS_AO_ABRIR }
    })
    // fecha a janela só se ela for desta mesa (você pode estar atendendo outra)
    setMesaAberta((aberta) => (aberta?.area === area && aberta?.id === lugar ? null : aberta))
    const como = forma ? ` · ${nomeDaForma(forma)}` : ''
    avisar(`${amb.tipo} ${lugar} ${amb.feminino ? 'fechada' : 'fechado'} · ${dinheiro(total)}${como}`)
  }

  function zerarExemplo() {
    setMesas(criarMesasVazias())
    setExemplo(false)
    avisar('Mesas zeradas. Bom expediente!')
  }

  // ── 4. Vendas (tela Admin) ────────────────────────────────────
  // Apaga as contas com esses ids. O aviso traz um "Desfazer"
  // que devolve tudo, caso tenha apagado sem querer.
  function apagarVendas(ids) {
    const apagar = new Set(ids)
    const apagadas = fechamentos.filter((conta) => apagar.has(conta.id))
    if (apagadas.length === 0) return
    setFechamentos((lista) => lista.filter((conta) => !apagar.has(conta.id)))
    banco.apagarVendas(apagadas)
    avisar(apagadas.length === 1 ? 'Venda apagada' : `${apagadas.length} vendas apagadas`, {
      rotulo: 'Desfazer',
      fazer() {
        setFechamentos((lista) =>
          [...lista.filter((conta) => !apagar.has(conta.id)), ...apagadas].sort((a, b) => a.fechadoEm - b.fechadoEm),
        )
        banco.salvarVendas(apagadas)
        avisar(apagadas.length === 1 ? 'Venda de volta' : 'Vendas de volta')
      },
    })
  }

  // ── 5. Ações do cardápio ──────────────────────────────────────
  // Igual ao mudarMesa: "mudar" recebe { cardapio, categorias } e devolve
  // a versão nova. Com o banco ligado, a mesma função vai para o banco.
  function mudarCardapio(mudar) {
    const novo = mudar({ cardapio, categorias })
    setCardapio(novo.cardapio)
    setCategorias(novo.categorias)
    banco.salvarCardapio(mudar)
  }

  function salvarProduto(produto) {
    mudarCardapio((dados) => ({
      ...dados,
      cardapio: dados.cardapio.some((p) => p.id === produto.id)
        ? dados.cardapio.map((p) => (p.id === produto.id ? produto : p))
        : [...dados.cardapio, produto],
    }))
    setEditando(null)
    avisar(`Produto salvo: ${produto.nome}`)
  }

  function excluirProduto(produtoId) {
    mudarCardapio((dados) => ({ ...dados, cardapio: dados.cardapio.filter((p) => p.id !== produtoId) }))
    setEditando(null)
    avisar('Produto excluído')
  }

  // ── 6. Ações das categorias ───────────────────────────────────
  // Criar e renomear devolvem '' quando dá certo, ou a mensagem de erro.
  function criarCategoria(nome) {
    const limpo = nome.trim()
    const erro = validarCategoria(limpo, categorias)
    if (erro) return erro
    mudarCardapio((dados) => ({
      ...dados,
      categorias: dados.categorias.includes(limpo) ? dados.categorias : [...dados.categorias, limpo],
    }))
    avisar(`Categoria criada: ${limpo}`)
    return ''
  }

  function renomearCategoria(nomeAntigo, nomeNovo) {
    const limpo = nomeNovo.trim()
    const erro = validarCategoria(limpo, categorias.filter((c) => c !== nomeAntigo))
    if (erro) return erro
    // os produtos guardam o nome da categoria, então eles mudam junto
    mudarCardapio((dados) => ({
      ...dados,
      categorias: dados.categorias.map((c) => (c === nomeAntigo ? limpo : c)),
      cardapio: dados.cardapio.map((p) => (p.categoria === nomeAntigo ? { ...p, categoria: limpo } : p)),
    }))
    return ''
  }

  function excluirCategoria(nome) {
    if (cardapio.some((p) => p.categoria === nome)) return // só exclui categoria vazia
    mudarCardapio((dados) => ({ ...dados, categorias: dados.categorias.filter((c) => c !== nome) }))
    avisar(`Categoria excluída: ${nome}`)
  }

  // direcao: -1 sobe, +1 desce
  function moverCategoria(nome, direcao) {
    mudarCardapio((dados) => {
      const lista = dados.categorias
      const de = lista.indexOf(nome)
      const para = de + direcao
      if (de < 0 || para < 0 || para >= lista.length) return dados
      const nova = [...lista]
      ;[nova[de], nova[para]] = [nova[para], nova[de]]
      return { ...dados, categorias: nova }
    })
  }

  function trocarAba(id) {
    setAba(id)
    window.scrollTo({ top: 0 })
  }

  // ── 7. Dados da mesa que está aberta na janela ────────────────
  const ambienteAberto = mesaAberta && AMBIENTES.find((a) => a.id === mesaAberta.area)
  const lugarAberto = ambienteAberto?.lugares.find((l) => l.id === mesaAberta.id)
  const mesaDaJanela = mesaAberta && mesas[mesaAberta.area].find((m) => m.id === mesaAberta.id)

  // Texto do topo: muda conforme a tela
  let marcador = ''
  let selo = null
  if (aba === 'cardapio') {
    marcador = '04 / Cardápio'
    selo = 'Editável'
  } else if (aba === 'admin') {
    marcador = '05 / Administração'
    selo = 'Caixa'
  } else {
    marcador = `${ambiente.numero} / ${ambiente.marcador}`
    selo = (
      <>
        <span className="ponto-aberto" aria-hidden="true" />
        Aberto
      </>
    )
  }

  // ── 8. O que aparece na tela ──────────────────────────────────
  return (
    <div className="app">
      <Cabecalho marcador={marcador} hora={horaAgora(agora)} selo={selo} sync={banco.ligado ? banco.estado : null} />

      {aba === 'admin' && (
        <TelaAdmin
          fechamentos={fechamentos}
          cardapio={cardapio}
          agora={agora}
          onApagar={apagarVendas}
          banco={banco}
          // o que vai para o banco se este for o primeiro celular a conectar
          // (mesas de exemplo não vão: o banco começa com as mesas livres)
          dadosDesteCelular={() => ({ mesas: exemplo ? criarMesasVazias() : mesas, cardapio, categorias, fechamentos })}
        />
      )}

      {aba === 'cardapio' && (
        <TelaCardapio
          cardapio={cardapio}
          categorias={categorias}
          agora={agora}
          onNovo={(categoria, nome) => setEditando({ produto: null, categoria, nome })}
          onEditar={(produto) => setEditando({ produto })}
          onCategorias={() => setVendoCategorias(true)}
        />
      )}

      {ambiente && (
        <main className="ambiente" key={aba}>
          <Cena
            ambiente={ambiente}
            mesas={mesas[ambiente.id]}
            naMaquininha={naMaquininha}
            mesaAberta={mesaAberta?.area === ambiente.id ? mesaAberta.id : null}
            agora={agora}
            onAbrirMesa={(id) => setMesaAberta({ area: ambiente.id, id })}
          />
          <ResumoArea
            ambiente={ambiente}
            mesas={mesas[ambiente.id]}
            naMaquininha={naMaquininha}
            agora={agora}
            fechadoHoje={fechadoHoje}
            contasHoje={contasDeHoje.length}
            exemplo={exemplo}
            onAbrirMesa={(id) => setMesaAberta({ area: ambiente.id, id })}
            onZerarExemplo={zerarExemplo}
            onVerVendas={() => trocarAba('admin')}
          />
        </main>
      )}

      <Navegacao aba={aba} ocupadasPorArea={ocupadasPorArea} onTrocar={trocarAba} />

      {mesaDaJanela && (
        <PainelPedido
          key={`${mesaAberta.area}-${mesaAberta.id}`}
          ambiente={ambienteAberto}
          lugar={lugarAberto}
          mesa={mesaDaJanela}
          cardapio={cardapio}
          categorias={categorias}
          vendidos={vendidosNaSemana}
          agora={agora}
          onAdicionar={adicionarProduto}
          onAvulso={adicionarAvulso}
          onQuantidade={mudarQuantidade}
          onPreco={mudarPreco}
          onPessoas={mudarPessoas}
          onPagar={(dados) => pagar({ area: mesaAberta.area, lugar: mesaAberta.id, ...dados })}
          cobranca={caixa.cobrancas.find((c) => c.chave === chaveDaMesa(mesaAberta.area, mesaAberta.id))}
          onCobrar={(dados) => caixa.cobrar({ area: mesaAberta.area, lugar: mesaAberta.id, ...dados })}
          onCancelarCobranca={() => caixa.cancelar(chaveDaMesa(mesaAberta.area, mesaAberta.id))}
          onEsquecerCobranca={() => caixa.esquecer(chaveDaMesa(mesaAberta.area, mesaAberta.id))}
          onFechar={() => setMesaAberta(null)}
        />
      )}

      {editando && (
        <EditorProduto
          produto={editando.produto}
          categoriaInicial={editando.categoria}
          nomeInicial={editando.nome}
          categorias={categorias}
          numero={editando.produto ? String(cardapio.indexOf(editando.produto) + 1).padStart(2, '0') : null}
          onCriarCategoria={criarCategoria}
          onSalvar={salvarProduto}
          onExcluir={excluirProduto}
          onFechar={() => setEditando(null)}
        />
      )}

      {vendoCategorias && (
        <GerenciarCategorias
          categorias={categorias}
          cardapio={cardapio}
          onCriar={criarCategoria}
          onRenomear={renomearCategoria}
          onExcluir={excluirCategoria}
          onMover={moverCategoria}
          onFechar={() => setVendoCategorias(false)}
        />
      )}

      {aviso && (
        <div key={aviso.id} className={aviso.acao ? 'aviso com-acao' : 'aviso'} role="status">
          <span>{aviso.texto}</span>
          {aviso.acao && (
            <button type="button" className="aviso-acao" onClick={aviso.acao.fazer}>
              {aviso.acao.rotulo}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
