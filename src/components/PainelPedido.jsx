import { useState } from 'react'
import Folha from './Folha.jsx'
import Contador from './Contador.jsx'
import CampoPreco from './CampoPreco.jsx'
import ImagemProduto from './ImagemProduto.jsx'
import FiltroCategorias from './FiltroCategorias.jsx'
import { IconeDesfazer, IconeFechar, IconeLupa } from './Icones.jsx'
import { categoriasParaFiltro } from '../data/cardapio.js'
import { almocoDoDia } from '../data/almoco.js'
import { PRATO_DO_DIA } from '../data/sprites.js'
import { dinheiro, metade, quantidadeDeItens, totalDoPedido } from '../utils/dinheiro.js'
import { haQuantoTempo } from '../utils/tempo.js'
import { combinaComBusca } from '../utils/texto.js'

// Janela da mesa: o pedido, o cardápio para adicionar e o fechamento da conta
export default function PainelPedido({
  ambiente,
  lugar,
  mesa,
  cardapio,
  categorias,
  agora,
  onAdicionar,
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

  const ocupada = mesa.pedidos.length > 0
  const itens = quantidadeDeItens(mesa.pedidos)
  const subtotal = totalDoPedido(mesa.pedidos)
  const taxa = servico ? subtotal * 0.1 : 0
  const totalFinal = subtotal + taxa
  const nome = `${ambiente.tipo} ${lugar.id}`

  const rodape = fechandoConta ? (
    <div className="rodape-botoes">
      <button type="button" className="botao-secundario" onClick={() => setFechandoConta(false)}>
        Voltar
      </button>
      <button type="button" className="botao-principal" onClick={() => onPagar({ total: totalFinal, taxa })}>
        Confirmar pagamento
      </button>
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
              pedidos={mesa.pedidos}
              agora={agora}
              onAdicionar={onAdicionar}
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

// Grade com os produtos do cardápio: cada toque soma 1 no pedido.
// Dá para achar o produto pela categoria OU digitando o nome na busca.
function EscolherProdutos({ cardapio, categorias, pedidos, agora, onAdicionar }) {
  const [categoria, setCategoria] = useState('Todos')
  const [busca, setBusca] = useState('')
  // na mesa só aparecem as categorias que têm produto
  const opcoes = categoriasParaFiltro(categorias, cardapio)
  const ativa = opcoes.includes(categoria) ? categoria : 'Todos'
  const buscando = busca.trim() !== ''

  // buscando: procura no cardápio inteiro. Sem busca: usa a categoria escolhida.
  let lista = cardapio
  if (buscando) lista = cardapio.filter((produto) => combinaComBusca(produto, busca))
  else if (ativa !== 'Todos') lista = cardapio.filter((produto) => produto.categoria === ativa)

  function escolherCategoria(nome) {
    setCategoria(nome)
    setBusca('') // tocar numa categoria limpa a busca
  }

  if (cardapio.length === 0) {
    return <p className="texto-suave">O cardápio está vazio. Cadastre produtos na aba Cardápio.</p>
  }

  return (
    <div className="escolher-produtos">
      <div className="busca">
        <IconeLupa />
        <input
          type="search"
          value={busca}
          onChange={(evento) => setBusca(evento.target.value)}
          onKeyDown={(evento) => evento.key === 'Enter' && evento.currentTarget.blur()}
          placeholder="Buscar: brahma, 51, fritas…"
          aria-label="Buscar produto"
          enterKeyHint="search"
          autoComplete="off"
        />
        {buscando && (
          <button type="button" className="busca-limpar" aria-label="Limpar busca" onClick={() => setBusca('')}>
            <IconeFechar />
          </button>
        )}
      </div>

      {/* enquanto busca, nenhuma categoria fica marcada */}
      <FiltroCategorias categorias={opcoes} ativa={buscando ? null : ativa} onEscolher={escolherCategoria} quebrar />

      {buscando && (
        <p className="busca-resultado" aria-live="polite">
          {lista.length === 0
            ? `Nada encontrado para “${busca.trim()}”.`
            : `${lista.length} ${lista.length === 1 ? 'produto' : 'produtos'} para “${busca.trim()}”`}
        </p>
      )}

      <ul className="grade-produtos">
        {lista.map((produto) => {
          const noPedido = pedidos.filter((l) => l.produtoId === produto.id).reduce((soma, l) => soma + l.qtd, 0)
          return (
            <li key={produto.id}>
              <button
                type="button"
                className="produto-toque"
                aria-label={`Adicionar ${produto.nome}, ${dinheiro(produto.preco)}${noPedido ? `, já tem ${noPedido}` : ''}`}
                onClick={() => onAdicionar(produto)}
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
        })}
      </ul>
    </div>
  )
}

// Resumo final: serviço de 10% e divisão da conta
function FecharConta({ itens, subtotal, taxa, total, servico, onServico, dividirPor, onDividir }) {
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
          <input type="checkbox" checked={servico} onChange={(evento) => onServico(evento.target.checked)} />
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
    </div>
  )
}
