import { useEffect, useState } from 'react'
import Folha from './Folha.jsx'
import Contador from './Contador.jsx'
import CampoPreco from './CampoPreco.jsx'
import CampoDinheiro from './CampoDinheiro.jsx'
import ImagemProduto from './ImagemProduto.jsx'
import FiltroCategorias from './FiltroCategorias.jsx'
import CampoBusca from './CampoBusca.jsx'
import { IconeDesfazer, IconeEstrela } from './Icones.jsx'
import { categoriasParaFiltro } from '../data/cardapio.js'
import { destaquesDoCardapio } from '../data/vendas.js'
import { fecharTeclado, naoTirarFoco } from '../utils/teclado.js'
import { almocoDoDia } from '../data/almoco.js'
import { PRATO_DO_DIA } from '../data/sprites.js'
import { arredondar, dinheiro, metade, quantidadeDeItens, totalDoPedido } from '../utils/dinheiro.js'
import { haQuantoTempo } from '../utils/tempo.js'
import { buscarProdutos, resultadoDaBusca } from '../utils/texto.js'
import { FORMAS, NAO_PAGO, PAGO, chamarApi, maquininhaSalva } from '../utils/maquininha.js'

// Janela da mesa: o pedido, o cardápio para adicionar e o fechamento da conta
export default function PainelPedido({
  ambiente,
  lugar,
  mesa,
  cardapio,
  categorias,
  vendidos, // quanto cada produto vendeu na semana (para os "Mais vendidos")
  agora,
  onAdicionar,
  onAvulso,
  onQuantidade,
  onPreco,
  onPessoas,
  onPagar,
  onFechar,
}) {
  const [vista, setVista] = useState(mesa.pedidos.length > 0 ? 'pedido' : 'cardapio')
  const [fechandoConta, setFechandoConta] = useState(false)
  const [servico, setServico] = useState(false)
  const [dividirPor, setDividirPor] = useState(mesa.pessoas)
  const [forma, setForma] = useState(null) // 'credito' | 'debito' | 'pix' | 'dinheiro'
  // cobrança na maquininha: null | { fase: 'enviando' | 'esperando' | 'erro', id?, mensagem? }
  const [cobranca, setCobranca] = useState(null)

  const ocupada = mesa.pedidos.length > 0
  const itens = quantidadeDeItens(mesa.pedidos)
  const subtotal = totalDoPedido(mesa.pedidos)
  const taxa = servico ? subtotal * 0.1 : 0
  const totalFinal = subtotal + taxa
  const nome = `${ambiente.tipo} ${lugar.id}`

  // ── Maquininha ──
  const maquininha = maquininhaSalva()
  const vaiNaMaquininha = forma !== null && forma !== 'dinheiro' && maquininha !== null
  const esperando = cobranca?.fase === 'enviando' || cobranca?.fase === 'esperando'

  const fecharComo = (cobrancaId) => onPagar({ total: totalFinal, taxa, forma, cobrancaId })

  // 1. manda a cobrança para a maquininha
  async function cobrar() {
    setCobranca({ fase: 'enviando' })
    try {
      const resposta = await chamarApi('/api/cobrar', {
        metodo: 'POST',
        corpo: {
          terminalId: maquininha.terminalId,
          valor: arredondar(totalFinal),
          forma,
          referencia: `${ambiente.id}-${lugar.id}-${Date.now()}`,
        },
      })
      setCobranca({ fase: 'esperando', id: resposta.id })
    } catch (erro) {
      setCobranca({ fase: 'erro', mensagem: erro.message })
    }
  }

  // 2. enquanto espera, pergunta a cada 2,5 segundos se o cliente já pagou
  useEffect(() => {
    if (cobranca?.fase !== 'esperando') return
    const id = cobranca.id
    const timer = setInterval(async () => {
      try {
        const { status } = await chamarApi(`/api/cobranca?id=${id}`)
        if (status === PAGO) {
          clearInterval(timer)
          onPagar({ total: totalFinal, taxa, forma, cobrancaId: id })
        } else if (NAO_PAGO.includes(status)) {
          clearInterval(timer)
          setCobranca({ fase: 'erro', mensagem: 'O pagamento não foi feito na maquininha.' })
        }
      } catch {
        // internet falhou um instante: tenta de novo na próxima volta
      }
    }, 2500)
    return () => clearInterval(timer)
  }, [cobranca, forma, onPagar, taxa, totalFinal])

  // 3. desiste da cobrança (ela some da maquininha)
  async function cancelarCobranca() {
    const id = cobranca?.id
    setCobranca(null)
    if (id) await chamarApi(`/api/cobranca?id=${id}&acao=cancelar`, { metodo: 'POST' }).catch(() => {})
  }

  let botaoPrincipal
  if (esperando) {
    botaoPrincipal = (
      <button type="button" className="botao-principal" disabled>
        {cobranca.fase === 'enviando' ? 'Enviando…' : 'Esperando o cliente…'}
      </button>
    )
  } else if (forma === null) {
    botaoPrincipal = (
      <button type="button" className="botao-principal" disabled>
        Escolha como vai pagar
      </button>
    )
  } else if (vaiNaMaquininha) {
    botaoPrincipal = (
      <button type="button" className="botao-principal" onClick={cobrar}>
        {cobranca?.fase === 'erro' ? 'Cobrar de novo' : 'Cobrar na maquininha'}
      </button>
    )
  } else {
    botaoPrincipal = (
      <button type="button" className="botao-principal" onClick={() => fecharComo()}>
        Confirmar pagamento
      </button>
    )
  }

  const rodape = fechandoConta ? (
    <div className="rodape-botoes">
      {esperando ? (
        <button type="button" className="botao-secundario" onClick={cancelarCobranca}>
          Cancelar cobrança
        </button>
      ) : (
        <button
          type="button"
          className="botao-secundario"
          onClick={() => {
            setFechandoConta(false)
            setCobranca(null)
          }}
        >
          Voltar
        </button>
      )}
      {botaoPrincipal}
    </div>
  ) : (
    <div className="rodape-pedido">
      <p className="rodape-total">
        <small>{ambiente.feminino ? 'Total da mesa' : 'Total do lugar'}</small>
        <strong>{dinheiro(subtotal)}</strong>
      </p>
      <button
        type="button"
        className="botao-principal"
        disabled={!ocupada}
        onClick={() => {
          setDividirPor(mesa.pessoas)
          setFechandoConta(true)
        }}
      >
        Fechar conta
      </button>
    </div>
  )

  return (
    <Folha
      marcador={`${ambiente.numero} / ${ambiente.marcador}`}
      titulo={fechandoConta ? `Conta · ${nome}` : nome}
      aoFechar={onFechar}
      rodape={rodape}
    >
      {fechandoConta ? (
        <FecharConta
          itens={itens}
          subtotal={subtotal}
          taxa={taxa}
          total={totalFinal}
          servico={servico}
          onServico={setServico}
          dividirPor={dividirPor}
          onDividir={(delta) => setDividirPor((n) => Math.min(20, Math.max(1, n + delta)))}
          forma={forma}
          onForma={(nova) => {
            setForma(nova)
            setCobranca(null)
          }}
          travado={esperando}
          temMaquininha={maquininha !== null}
          cobranca={cobranca}
          onConfirmarSemMaquininha={() => fecharComo()}
        />
      ) : (
        <>
          <div className="status-mesa">
            <p className="status-texto">
              <span className={ocupada ? 'bolinha ocupada' : 'bolinha'} />
              {ocupada ? `Aberta ${haQuantoTempo(mesa.abertaEm, agora)}` : 'Livre'}
            </p>
            <div className="pessoas">
              <span>Pessoas</span>
              <Contador
                valor={mesa.pessoas}
                rotulo="pessoas"
                desativarMenos={mesa.pessoas <= 1}
                onMenos={() => onPessoas(-1)}
                onMais={() => onPessoas(+1)}
              />
            </div>
          </div>

          <div className="alternador-fixo">
            <div className="alternador" role="tablist" aria-label="Pedido ou cardápio">
              <button type="button" role="tab" aria-selected={vista === 'pedido'} onClick={() => setVista('pedido')}>
                Pedido{itens > 0 ? ` · ${itens}` : ''}
              </button>
              <button type="button" role="tab" aria-selected={vista === 'cardapio'} onClick={() => setVista('cardapio')}>
                Adicionar itens
              </button>
            </div>
          </div>

          {vista === 'pedido' &&
            (ocupada ? (
              <ul className="lista-pedido">
                {mesa.pedidos.map((linha) => (
                  <LinhaPedido
                    key={linha.id}
                    linha={linha}
                    foto={cardapio.find((p) => p.id === linha.produtoId)?.foto}
                    onQuantidade={onQuantidade}
                    onPreco={onPreco}
                  />
                ))}
              </ul>
            ) : (
              <div className="vazio">
                <p className="vazio-titulo">Nada pedido ainda.</p>
                <p className="texto-suave">Escolha os produtos do cardápio para abrir a conta.</p>
                <button type="button" className="botao-amarelo" onClick={() => setVista('cardapio')}>
                  Ver o cardápio →
                </button>
              </div>
            ))}

          {vista === 'cardapio' && (
            <EscolherProdutos
              cardapio={cardapio}
              categorias={categorias}
              vendidos={vendidos}
              pedidos={mesa.pedidos}
              agora={agora}
              onAdicionar={onAdicionar}
              onAvulso={onAvulso}
            />
          )}
        </>
      )}
    </Folha>
  )
}

// Um item do pedido: quantidade, preço editável, meia porção e total da linha
function LinhaPedido({ linha, foto, onQuantidade, onPreco }) {
  const meia = linha.preco === metade(linha.precoOriginal)
  const editado = linha.preco !== linha.precoOriginal

  return (
    <li className="linha-pedido">
      <div className="linha-imagem">
        <ImagemProduto foto={foto} sprite={linha.sprite} tamanho={36} />
      </div>
      <div className="linha-nome">
        <p>{linha.nome}</p>
        {meia && <span className="etiqueta-meia">meia porção</span>}
        {editado && !meia && (
          <button type="button" className="desfazer-preco" onClick={() => onPreco(linha.id, linha.precoOriginal)}>
            <IconeDesfazer /> voltar a {dinheiro(linha.precoOriginal)}
          </button>
        )}
      </div>
      <p className="linha-total">{dinheiro(linha.preco * linha.qtd)}</p>
      <div className="linha-preco">
        <CampoPreco valor={linha.preco} rotulo={`Preço de cada ${linha.nome}`} onMudar={(valor) => onPreco(linha.id, valor)} />
        <button
          type="button"
          className="botao-meia"
          aria-pressed={meia}
          aria-label="Meia porção"
          onClick={() => onPreco(linha.id, meia ? linha.precoOriginal : metade(linha.precoOriginal))}
        >
          ½
        </button>
      </div>
      <Contador
        valor={linha.qtd}
        rotulo={`quantidade de ${linha.nome}`}
        onMenos={() => onQuantidade(linha.id, -1)}
        onMais={() => onQuantidade(linha.id, +1)}
      />
    </li>
  )
}

// Valor avulso: escreve o que é e quanto custa (ex.: meia porção de fritas, R$ 9,00)
function ValorAvulso({ onAdicionar }) {
  const [aberto, setAberto] = useState(false)
  const [nome, setNome] = useState('')
  const [centavos, setCentavos] = useState(0)

  if (!aberto) {
    return (
      <button type="button" className="botao-avulso" onClick={() => setAberto(true)}>
        <strong>+ Valor avulso</strong>
        <span>meia porção, outro preço…</span>
      </button>
    )
  }

  function adicionar() {
    onAdicionar({ nome: nome.trim() || 'Valor avulso', preco: centavos / 100 })
    setNome('')
    setCentavos(0)
    setAberto(false)
  }

  return (
    <div className="avulso">
      <p className="marcador">Valor avulso</p>
      <label className="campo">
        <span>O que é</span>
        <input
          value={nome}
          onChange={(evento) => setNome(evento.target.value)}
          placeholder="Ex.: meia porção de fritas"
          maxLength={60}
          autoComplete="off"
        />
      </label>
      <div className="campo">
        <span>Valor</span>
        <CampoDinheiro className="campo-com-prefixo" centavos={centavos} onMudar={setCentavos} rotulo="Valor" />
      </div>
      <div className="confirmar-botoes">
        <button type="button" className="botao-secundario" onClick={() => setAberto(false)}>
          Cancelar
        </button>
        <button type="button" className="botao-principal" disabled={centavos === 0} onClick={adicionar}>
          Pôr na mesa
        </button>
      </div>
    </div>
  )
}

// Grade com os produtos do cardápio: cada toque soma 1 no pedido.
// Dá para achar o produto pela categoria OU digitando o nome na busca.
// Em "Todos", os que mais venderam na semana aparecem em cima, em "Mais vendidos".
const SEM_VENDAS = new Map()
const QUANTOS_DESTAQUES = 6 // 6 cabe certinho em 2 ou 3 colunas

function EscolherProdutos({ cardapio, categorias, vendidos = SEM_VENDAS, pedidos, agora, onAdicionar, onAvulso }) {
  const [categoria, setCategoria] = useState('Todos')
  const [busca, setBusca] = useState('')
  // na mesa só aparecem as categorias que têm produto
  const opcoes = categoriasParaFiltro(categorias, cardapio)
  const ativa = opcoes.includes(categoria) ? categoria : 'Todos'
  const buscando = busca.trim() !== ''

  // os destaques só aparecem em "Todos" e sem busca
  const destaques = !buscando && ativa === 'Todos' ? destaquesDoCardapio(cardapio, vendidos, QUANTOS_DESTAQUES) : []
  const ehDestaque = new Set(destaques.map((produto) => produto.id))

  // buscando: procura no cardápio inteiro. Sem busca: usa a categoria escolhida.
  let lista = cardapio
  if (buscando) lista = buscarProdutos(cardapio, busca, vendidos) // o mais parecido (e mais vendido) vem primeiro
  else if (ativa !== 'Todos') lista = cardapio.filter((produto) => produto.categoria === ativa)
  else lista = cardapio.filter((produto) => !ehDestaque.has(produto.id)) // sem repetir os destaques

  function escolherCategoria(nome) {
    setCategoria(nome)
    setBusca('') // tocar numa categoria limpa a busca
    fecharTeclado()
  }

  if (cardapio.length === 0) {
    return <p className="texto-suave">O cardápio está vazio. Cadastre produtos na aba Cardápio.</p>
  }

  // o mesmo botão de produto serve para as duas grades
  const botao = (produto) => (
    <BotaoProduto key={produto.id} produto={produto} pedidos={pedidos} agora={agora} onAdicionar={onAdicionar} />
  )

  return (
    <div className="escolher-produtos">
      <ValorAvulso onAdicionar={onAvulso} />

      <CampoBusca valor={busca} onMudar={setBusca} placeholder="Buscar: brahma, 51, fritas…" />

      {/* enquanto busca, nenhuma categoria fica marcada */}
      <FiltroCategorias categorias={opcoes} ativa={buscando ? null : ativa} onEscolher={escolherCategoria} quebrar />

      {buscando && (
        <p className="busca-resultado" aria-live="polite">
          {resultadoDaBusca(lista.length, busca)}
        </p>
      )}

      {destaques.length > 0 && (
        <>
          <h3 className="grade-titulo grade-titulo-destaque">
            <IconeEstrela />
            Mais vendidos
            <span className="grade-titulo-detalhe">· últimos 7 dias</span>
          </h3>
          <ul className="grade-produtos" aria-label="Mais vendidos">
            {destaques.map(botao)}
          </ul>
          <h3 className="grade-titulo">Todos os produtos</h3>
        </>
      )}

      <ul className="grade-produtos">{lista.map(botao)}</ul>
    </div>
  )
}

// Um produto da grade: foto, nome, preço e quantos já tem na mesa
function BotaoProduto({ produto, pedidos, agora, onAdicionar }) {
  const noPedido = pedidos.filter((l) => l.produtoId === produto.id).reduce((soma, l) => soma + l.qtd, 0)
  return (
    <li>
      <button
        type="button"
        className="produto-toque"
        aria-label={`Adicionar ${produto.nome}, ${dinheiro(produto.preco)}${noPedido ? `, já tem ${noPedido}` : ''}`}
        // com o teclado aberto na busca: o toque já adiciona, e só depois o teclado fecha
        onMouseDown={naoTirarFoco}
        onClick={() => {
          onAdicionar(produto)
          fecharTeclado()
        }}
      >
        <span className="produto-imagem">
          <ImagemProduto foto={produto.foto} sprite={produto.sprite} tamanho={32} />
        </span>
        <span className="produto-nome">{produto.nome}</span>
        {produto.sprite === PRATO_DO_DIA && <span className="produto-hoje">Hoje: {almocoDoDia(agora).nome}</span>}
        {produto.preco > 0 ? (
          <span className="produto-preco">{dinheiro(produto.preco)}</span>
        ) : (
          <span className="produto-preco sem-preco">Sem preço</span>
        )}
        {noPedido > 0 ? (
          <span key={noPedido} className="produto-qtd">
            {noPedido}
          </span>
        ) : (
          <span className="produto-mais" aria-hidden="true">
            +
          </span>
        )}
      </button>
    </li>
  )
}

// Resumo final: serviço de 10% e divisão da conta
function FecharConta({
  itens,
  subtotal,
  taxa,
  total,
  servico,
  onServico,
  dividirPor,
  onDividir,
  forma,
  onForma,
  travado,
  temMaquininha,
  cobranca,
  onConfirmarSemMaquininha,
}) {
  return (
    <div className="fechar-conta">
      <div className="conta-linha">
        <span>
          Subtotal · {itens} {itens === 1 ? 'item' : 'itens'}
        </span>
        <span>{dinheiro(subtotal)}</span>
      </div>
      <label className="conta-linha conta-servico">
        <span>
          <input
            type="checkbox"
            checked={servico}
            disabled={travado}
            onChange={(evento) => onServico(evento.target.checked)}
          />
          Serviço (10%)
        </span>
        <span>{dinheiro(taxa)}</span>
      </label>

      <p className="marcador conta-rotulo">Total a pagar</p>
      <p className="conta-total">{dinheiro(total)}</p>

      <div className="conta-dividir">
        <span>Dividir por</span>
        <Contador
          valor={dividirPor}
          rotulo="pessoas na divisão"
          desativarMenos={dividirPor <= 1}
          onMenos={() => onDividir(-1)}
          onMais={() => onDividir(+1)}
        />
      </div>
      <p className="texto-suave">
        {dividirPor > 1 ? `${dinheiro(total / dividirPor)} para cada um` : 'Uma pessoa paga tudo.'}
      </p>

      {/* como o cliente vai pagar */}
      <p className="marcador conta-rotulo">Forma de pagamento</p>
      <div className="formas" role="radiogroup" aria-label="Forma de pagamento">
        {FORMAS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="radio"
            aria-checked={forma === f.id}
            className={forma === f.id ? 'forma ativa' : 'forma'}
            disabled={travado}
            onClick={() => onForma(f.id)}
          >
            {f.nome}
          </button>
        ))}
      </div>

      {forma && forma !== 'dinheiro' && !temMaquininha && (
        <p className="texto-suave">
          Maquininha não ligada ao app: passe o valor nela e toque em Confirmar. (Para ligar, veja a aba Admin.)
        </p>
      )}
      {forma === 'pix' && temMaquininha && !cobranca && (
        <p className="texto-suave">A maquininha vai mostrar o QR Code do Pix para o cliente.</p>
      )}

      {cobranca && (
        <div className={cobranca.fase === 'erro' ? 'aviso-cobranca erro' : 'aviso-cobranca'} role="status">
          {cobranca.fase === 'enviando' && <p>Mandando {dinheiro(total)} para a maquininha…</p>}
          {cobranca.fase === 'esperando' && (
            <p>
              Cobrança na maquininha. Se ela não aparecer sozinha, toque em <strong>Cobrar</strong> na tela da
              maquininha. A conta fecha sozinha quando o cliente pagar.
            </p>
          )}
          {cobranca.fase === 'erro' && (
            <>
              <p>{cobranca.mensagem}</p>
              <button type="button" className="botao-linha" onClick={onConfirmarSemMaquininha}>
                Recebi de outro jeito, fechar a conta
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
