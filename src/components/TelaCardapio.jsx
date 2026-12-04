import { useState } from 'react'
import ImagemProduto from './ImagemProduto.jsx'
import FiltroCategorias from './FiltroCategorias.jsx'
import { categoriasParaFiltro } from '../data/cardapio.js'
import { almocoDoDia } from '../data/almoco.js'
import { PRATO_DO_DIA } from '../data/sprites.js'
import { dinheiro } from '../utils/dinheiro.js'

// Tela 04 do Figma: lista de produtos com foto, nome e preço
export default function TelaCardapio({ cardapio, categorias, agora, onNovo, onEditar, onCategorias }) {
  const [categoria, setCategoria] = useState('Todos')
  // aqui mostramos também as categorias vazias, para você ver as que acabou de criar
  const opcoes = categoriasParaFiltro(categorias, cardapio, true)
  const ativa = opcoes.includes(categoria) ? categoria : 'Todos'
  const lista = ativa === 'Todos' ? cardapio : cardapio.filter((p) => p.categoria === ativa)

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

      <FiltroCategorias categorias={opcoes} ativa={ativa} onEscolher={setCategoria} quebrar>
        <button type="button" className="chip chip-acao" onClick={onCategorias}>
          + Nova categoria
        </button>
      </FiltroCategorias>

      <div className="cardapio-cabeca">
        <h3>
          Seus produtos{ativa !== 'Todos' && <span className="cabeca-categoria"> · {ativa}</span>}
        </h3>
        <span>Foto · Nome · Preço</span>
      </div>

      {lista.length === 0 ? (
        <div className="vazio">
          <p className="vazio-titulo">Nada em {ativa} ainda.</p>
          <p className="texto-suave">Toque em “Adicionar produto” e ele já entra nesta categoria.</p>
        </div>
      ) : (
        <ul className="lista-produtos">
          {lista.map((produto) => {
            const numero = String(cardapio.indexOf(produto) + 1).padStart(2, '0')
            return (
              <li key={produto.id}>
                <button type="button" className="cartao-produto" onClick={() => onEditar(produto)}>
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

      {/* com um filtro escolhido, o produto novo já nasce nessa categoria */}
      <button type="button" className="botao-amarelo botao-largo" onClick={() => onNovo(ativa === 'Todos' ? null : ativa)}>
        +  Adicionar produto
      </button>
      <p className="dica">Toque num produto para mudar a foto, o nome ou o preço.</p>
    </main>
  )
}
