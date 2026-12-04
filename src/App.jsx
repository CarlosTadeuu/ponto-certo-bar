import { useEffect, useState } from 'react'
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
import { ajustarMesas, criarMesasDeExemplo, criarMesasVazias } from './data/mesas.js'
import { linhaNova } from './data/pedido.js'
import { lerSalvo, useSalvo } from './hooks/useSalvo.js'
import { useAgora } from './hooks/useAgora.js'
import { arredondar, dinheiro, totalDoPedido } from './utils/dinheiro.js'
import { horaAgora, mesmoDia } from './utils/tempo.js'
import { novoId } from './utils/id.js'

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

  // ── 2. Valores calculados a partir do estado ──────────────────
  const ambiente = AMBIENTES.find((a) => a.id === aba)
  const ocupadasPorArea = Object.fromEntries(
    AMBIENTES.map((a) => [a.id, mesas[a.id].filter((mesa) => mesa.pedidos.length > 0).length]),
  )
  const algumaAberta = Object.values(ocupadasPorArea).some((n) => n > 0)
  const contasDeHoje = fechamentos.filter((conta) => mesmoDia(conta.fechadoEm, agora))
  const fechadoHoje = contasDeHoje.reduce((soma, conta) => soma + conta.total, 0)

  // O exemplo acaba sozinho quando todas as mesas forem fechadas
  useEffect(() => {
    if (exemplo && !algumaAberta) setExemplo(false)
  }, [exemplo, algumaAberta, setExemplo])

  // O aviso (toast) some depois de alguns segundos.
  // Com botão (ex.: "Desfazer") ele fica mais tempo, para dar tempo de tocar.
  useEffect(() => {
    if (!aviso) return
    const timer = setTimeout(() => setAviso(null), aviso.acao ? 6000 : 2600)
    return () => clearTimeout(timer)
  }, [aviso])

  const avisar = (texto, acao) => setAviso({ texto, acao, id: Date.now() })

  // ── 3. Ações das mesas ────────────────────────────────────────
  // Muda só UMA mesa e mantém o resto igual
  function mudarMesa(area, id, mudar) {
    setMesas((atual) => ({
      ...atual,
      [area]: atual[area].map((mesa) => (mesa.id === id ? mudar(mesa) : mesa)),
    }))
  }

  function adicionarProduto(produto) {
    const { area, id } = mesaAberta
    const nova = linhaNova(produto) // o "Prato do dia" já vem com o almoço de hoje
    mudarMesa(area, id, (mesa) => {
      // se já tem esse item igualzinho (mesmo preço e desenho), só soma 1
      const igual = mesa.pedidos.find(
        (l) => l.produtoId === nova.produtoId && l.preco === nova.preco && l.sprite === nova.sprite,
      )
      const pedidos = igual
        ? mesa.pedidos.map((l) => (l === igual ? { ...l, qtd: l.qtd + 1 } : l))
        : [...mesa.pedidos, nova]
      return { ...mesa, pedidos, abertaEm: mesa.abertaEm ?? Date.now() }
    })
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

  function pagar({ total, taxa, forma, cobrancaId }) {
    const { area, id } = mesaAberta
    const amb = AMBIENTES.find((a) => a.id === area)
    const lugar = amb.lugares.find((l) => l.id === id)
    const mesa = mesas[area].find((m) => m.id === id)
    // a conta fechada guarda os itens: é assim que a tela Admin sabe o que mais vendeu
    const itens = mesa.pedidos.map((linha) => ({
      produtoId: linha.produtoId,
      nome: linha.nome,
      sprite: linha.sprite,
      preco: linha.preco,
      qtd: linha.qtd,
    }))
    const conta = {
      id: novoId('conta'),
      area,
      lugar: id,
      itens,
      subtotal: arredondar(totalDoPedido(itens)),
      taxa: arredondar(taxa),
      total: arredondar(total),
      forma: forma ?? null, // credito, debito, pix ou dinheiro
      cobrancaId: cobrancaId ?? null, // id da cobrança no Mercado Pago (se foi na maquininha)
      fechadoEm: Date.now(),
    }
    // guarda as últimas 2000 contas (mais de um mês de bar)
    setFechamentos((lista) => [...lista, conta].slice(-2000))
    mudarMesa(area, id, (mesa) => ({ ...mesa, pedidos: [], abertaEm: null, pessoas: lugar.assentos.length }))
    setMesaAberta(null)
    avisar(`${amb.tipo} ${id} ${amb.feminino ? 'fechada' : 'fechado'} · ${dinheiro(total)}`)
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
    avisar(apagadas.length === 1 ? 'Venda apagada' : `${apagadas.length} vendas apagadas`, {
      rotulo: 'Desfazer',
      fazer() {
        setFechamentos((lista) =>
          [...lista.filter((conta) => !apagar.has(conta.id)), ...apagadas].sort((a, b) => a.fechadoEm - b.fechadoEm),
        )
        avisar(apagadas.length === 1 ? 'Venda de volta' : 'Vendas de volta')
      },
    })
  }

  // ── 5. Ações do cardápio ──────────────────────────────────────
  function salvarProduto(produto) {
    setCardapio((lista) =>
      lista.some((p) => p.id === produto.id) ? lista.map((p) => (p.id === produto.id ? produto : p)) : [...lista, produto],
    )
    setEditando(null)
    avisar(`Produto salvo: ${produto.nome}`)
  }

  function excluirProduto(produtoId) {
    setCardapio((lista) => lista.filter((p) => p.id !== produtoId))
    setEditando(null)
    avisar('Produto excluído')
  }

  // ── 6. Ações das categorias ───────────────────────────────────
  // Criar e renomear devolvem '' quando dá certo, ou a mensagem de erro.
  function criarCategoria(nome) {
    const limpo = nome.trim()
    const erro = validarCategoria(limpo, categorias)
    if (erro) return erro
    setCategorias((lista) => [...lista, limpo])
    avisar(`Categoria criada: ${limpo}`)
    return ''
  }

  function renomearCategoria(nomeAntigo, nomeNovo) {
    const limpo = nomeNovo.trim()
    const erro = validarCategoria(limpo, categorias.filter((c) => c !== nomeAntigo))
    if (erro) return erro
    setCategorias((lista) => lista.map((c) => (c === nomeAntigo ? limpo : c)))
    // os produtos guardam o nome da categoria, então eles mudam junto
    setCardapio((lista) => lista.map((p) => (p.categoria === nomeAntigo ? { ...p, categoria: limpo } : p)))
    return ''
  }

  function excluirCategoria(nome) {
    if (cardapio.some((p) => p.categoria === nome)) return // só exclui categoria vazia
    setCategorias((lista) => lista.filter((c) => c !== nome))
    avisar(`Categoria excluída: ${nome}`)
  }

  // direcao: -1 sobe, +1 desce
  function moverCategoria(nome, direcao) {
    setCategorias((lista) => {
      const de = lista.indexOf(nome)
      const para = de + direcao
      if (de < 0 || para < 0 || para >= lista.length) return lista
      const nova = [...lista]
      ;[nova[de], nova[para]] = [nova[para], nova[de]]
      return nova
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
      <Cabecalho marcador={marcador} hora={horaAgora(agora)} selo={selo} />

      {aba === 'admin' && (
        <TelaAdmin fechamentos={fechamentos} cardapio={cardapio} agora={agora} onApagar={apagarVendas} />
      )}

      {aba === 'cardapio' && (
        <TelaCardapio
          cardapio={cardapio}
          categorias={categorias}
          agora={agora}
          onNovo={(categoria) => setEditando({ produto: null, categoria })}
          onEditar={(produto) => setEditando({ produto })}
          onCategorias={() => setVendoCategorias(true)}
        />
      )}

      {ambiente && (
        <main className="ambiente" key={aba}>
          <Cena
            ambiente={ambiente}
            mesas={mesas[ambiente.id]}
            mesaAberta={mesaAberta?.area === ambiente.id ? mesaAberta.id : null}
            agora={agora}
            onAbrirMesa={(id) => setMesaAberta({ area: ambiente.id, id })}
          />
          <ResumoArea
            ambiente={ambiente}
            mesas={mesas[ambiente.id]}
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
          agora={agora}
          onAdicionar={adicionarProduto}
          onQuantidade={mudarQuantidade}
          onPreco={mudarPreco}
          onPessoas={mudarPessoas}
          onPagar={pagar}
          onFechar={() => setMesaAberta(null)}
        />
      )}

      {editando && (
        <EditorProduto
          produto={editando.produto}
          categoriaInicial={editando.categoria}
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
