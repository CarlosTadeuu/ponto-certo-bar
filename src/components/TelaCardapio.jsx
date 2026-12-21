import { useLayoutEffect, useRef, useState } from 'react'
import ImagemProduto from './ImagemProduto.jsx'
import FiltroCategorias from './FiltroCategorias.jsx'
import CampoBusca from './CampoBusca.jsx'
import { categoriasParaFiltro } from '../data/cardapio.js'
import { almocoDoDia } from '../data/almoco.js'
import { PRATO_DO_DIA } from '../data/sprites.js'
import { dinheiro } from '../utils/dinheiro.js'
import { buscarProdutos, primeiraMaiuscula, resultadoDaBusca } from '../utils/texto.js'
import { fecharTeclado, naoTirarFoco } from '../utils/teclado.js'

// Tela 04 do Figma: lista de produtos com foto, nome e preço.
// No topo fica a barra "Buscar + Novo produto", que acompanha a rolagem da lista.
export default function TelaCardapio({ cardapio, categorias, agora, onNovo, onEditar, onCategorias }) {
  const [categoria, setCategoria] = useState('Todos')
  const [busca, setBusca] = useState('')
  // aqui mostramos também as categorias vazias, para você ver as que acabou de criar
  const opcoes = categoriasParaFiltro(categorias, cardapio, true)
  const ativa = opcoes.includes(categoria) ? categoria : 'Todos'
  const buscando = busca.trim() !== ''

  // buscando: procura no cardápio inteiro. Sem busca: usa a categoria escolhida.
  let lista = cardapio
  if (buscando) lista = buscarProdutos(cardapio, busca) // o mais parecido vem primeiro
  else if (ativa !== 'Todos') lista = cardapio.filter((produto) => produto.categoria === ativa)

  // Se você rolou a lista (a barra está grudada no topo) e a busca ou a categoria muda,
  // a tela sobe só o necessário para o 1º resultado aparecer logo abaixo da barra.
  const areaDosProdutos = useRef(null)
  useLayoutEffect(() => {
    const topo = areaDosProdutos.current?.getBoundingClientRect().top ?? 0
    if (topo < 0) window.scrollBy(0, topo)
  }, [busca, ativa])

  function escolherCategoria(nome) {
    setCategoria(nome)
    setBusca('') // tocar numa categoria limpa a busca
    fecharTeclado()
  }

  // com uma categoria escolhida, o produto novo já nasce nela
  function novoProduto(nome = '') {
    fecharTeclado() // fecha antes de abrir a janela, senão ela devolve o foco para a busca ao fechar
    onNovo(buscando || ativa === 'Todos' ? null : ativa, nome)
  }

  return (
    <main className="cardapio">
      <div className="cardapio-intro">
        <h2 className="cardapio-titulo">
          Do nosso boteco
          <br />
          para a sua mesa.
        </h2>
        <p className="texto-suave">Monte seu cardápio com a foto, o nome e o preço de cada produto.</p>
      </div>

      <section className="cardapio-produtos" ref={areaDosProdutos} aria-label="Seus produtos">
        <div className="cardapio-barra">
          <CampoBusca valor={busca} onMudar={setBusca} placeholder="Buscar produto…" />
          <button
            type="button"
            className="botao-amarelo cardapio-novo"
            aria-label="Novo produto"
            onMouseDown={naoTirarFoco} // funciona no 1º toque, mesmo com o teclado aberto
            onClick={() => novoProduto()}
          >
            {/* em celular bem estreito, o "produto" some e fica só "+ Novo" */}
            +  Novo<span className="cardapio-novo-resto"> produto</span>
          </button>
        </div>

        {/* enquanto busca, nenhuma categoria fica marcada */}
        <FiltroCategorias categorias={opcoes} ativa={buscando ? null : ativa} onEscolher={escolherCategoria} quebrar>
          <button
            type="button"
            className="chip chip-acao"
            onMouseDown={naoTirarFoco}
            onClick={() => {
              fecharTeclado()
              onCategorias()
            }}
          >
            + Nova categoria
          </button>
        </FiltroCategorias>

        <div className="cardapio-cabeca">
          <h3>
            Seus produtos
            {!buscando && ativa !== 'Todos' && <span className="cabeca-categoria"> · {ativa}</span>}
          </h3>
          <span>Foto · Nome · Preço</span>
        </div>

        {buscando && lista.length > 0 && (
          <p className="busca-resultado" aria-live="polite">
            {resultadoDaBusca(lista.length, busca)}
          </p>
        )}

        {lista.length === 0 && buscando && (
          // não achou: dá para cadastrar na hora, com o nome já preenchido
          <div className="vazio" aria-live="polite">
            <p className="vazio-titulo">Nada encontrado.</p>
            <p className="texto-suave">
              Não tem “{busca.trim()}” no cardápio. Confira se escreveu certo ou cadastre agora:
            </p>
            <button
              type="button"
              className="botao-amarelo botao-quebra"
              onMouseDown={naoTirarFoco}
              onClick={() => novoProduto(primeiraMaiuscula(busca.trim()))}
            >
              +  Cadastrar “{primeiraMaiuscula(busca.trim())}”
            </button>
          </div>
        )}

        {lista.length === 0 && !buscando && (
          <div className="vazio">
            <p className="vazio-titulo">Nada em {ativa} ainda.</p>
            <p className="texto-suave">Toque em “Novo produto” e ele já entra nesta categoria.</p>
          </div>
        )}

        {lista.length > 0 && (
          <ul className="lista-produtos">
            {lista.map((produto) => {
              const numero = String(cardapio.indexOf(produto) + 1).padStart(2, '0')
              return (
                <li key={produto.id}>
                  <button
                    type="button"
                    className="cartao-produto"
                    onMouseDown={naoTirarFoco} // funciona no 1º toque, mesmo com o teclado aberto
                    onClick={() => {
                      fecharTeclado() // fecha antes de abrir a janela de editar
                      onEditar(produto)
                    }}
                  >
                    <span className="cartao-foto">
                      <ImagemProduto foto={produto.foto} sprite={produto.sprite} tamanho={56} />
                    </span>
                    <span className="cartao-dados">
                      <span className="cartao-numero">
                        Produto {numero} · {produto.categoria}
                      </span>
                      <span className="cartao-nome">{produto.nome}</span>
                      {produto.sprite === PRATO_DO_DIA && (
                        <span className="cartao-hoje">Hoje: {almocoDoDia(agora).nome}</span>
                      )}
                      <span className="cartao-descricao">{produto.descricao || 'Adicione uma breve descrição.'}</span>
                      <span className="cartao-preco">
                        {dinheiro(produto.preco)}
                        {/* produto que veio da foto sem preço: lembrete para preencher */}
                        {produto.preco === 0 && <span className="selo-sem-preco">Sem preço</span>}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        <p className="dica">Toque num produto para mudar a foto, o nome ou o preço.</p>
      </section>
    </main>
  )
}
