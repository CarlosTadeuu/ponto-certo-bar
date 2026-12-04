import { useState } from 'react'
import Folha from './Folha.jsx'
import { IconeDescer, IconeLapis, IconeLixeira, IconeSubir } from './Icones.jsx'

// Janela para criar, renomear, mudar a ordem e excluir categorias.
// A ordem daqui é a mesma ordem dos botões de filtro.
export default function GerenciarCategorias({ categorias, cardapio, onCriar, onRenomear, onExcluir, onMover, onFechar }) {
  const [nova, setNova] = useState('')
  const [erro, setErro] = useState('')
  const [renomeando, setRenomeando] = useState(null) // nome da categoria que está sendo renomeada
  const [novoNome, setNovoNome] = useState('')

  function criar(evento) {
    evento.preventDefault()
    const problema = onCriar(nova)
    setErro(problema)
    if (!problema) setNova('')
  }

  function salvarNome(evento) {
    evento.preventDefault()
    const problema = onRenomear(renomeando, novoNome)
    setErro(problema)
    if (!problema) setRenomeando(null)
  }

  return (
    <Folha marcador="04 / Cardápio" titulo="Categorias" aoFechar={onFechar}>
      <form className="nova-categoria" onSubmit={criar}>
        <label className="campo">
          <span>Nova categoria</span>
          <div className="linha-campo">
            <input
              value={nova}
              onChange={(evento) => setNova(evento.target.value)}
              placeholder="Ex.: Drinks"
              maxLength={20}
              autoComplete="off"
              enterKeyHint="done"
            />
            <button type="submit" className="botao-principal">
              Criar
            </button>
          </div>
        </label>
      </form>

      {erro && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}

      <ul className="lista-categorias">
        {categorias.map((nome, posicao) => {
          const produtos = cardapio.filter((p) => p.categoria === nome).length

          if (renomeando === nome) {
            return (
              <li key={nome} className="categoria-item">
                <form className="linha-campo" onSubmit={salvarNome}>
                  <input
                    autoFocus
                    value={novoNome}
                    onChange={(evento) => setNovoNome(evento.target.value)}
                    maxLength={20}
                    aria-label={`Novo nome para ${nome}`}
                  />
                  <button type="submit" className="botao-principal">
                    Salvar
                  </button>
                  <button
                    type="button"
                    className="botao-secundario"
                    onClick={() => {
                      setRenomeando(null)
                      setErro('')
                    }}
                  >
                    Cancelar
                  </button>
                </form>
              </li>
            )
          }

          return (
            <li key={nome} className="categoria-item">
              <div className="categoria-info">
                <p className="categoria-nome">{nome}</p>
                <p className="texto-suave">
                  {produtos === 0 ? 'Nenhum produto' : `${produtos} ${produtos === 1 ? 'produto' : 'produtos'}`}
                </p>
              </div>
              <div className="categoria-acoes">
                <button
                  type="button"
                  className="botao-icone"
                  aria-label={`Subir ${nome}`}
                  disabled={posicao === 0}
                  onClick={() => onMover(nome, -1)}
                >
                  <IconeSubir />
                </button>
                <button
                  type="button"
                  className="botao-icone"
                  aria-label={`Descer ${nome}`}
                  disabled={posicao === categorias.length - 1}
                  onClick={() => onMover(nome, +1)}
                >
                  <IconeDescer />
                </button>
                <button
                  type="button"
                  className="botao-icone"
                  aria-label={`Renomear ${nome}`}
                  onClick={() => {
                    setRenomeando(nome)
                    setNovoNome(nome)
                    setErro('')
                  }}
                >
                  <IconeLapis />
                </button>
                <button
                  type="button"
                  className="botao-icone perigo"
                  aria-label={produtos > 0 ? `${nome} tem produtos, não dá para excluir` : `Excluir ${nome}`}
                  disabled={produtos > 0 || categorias.length === 1}
                  onClick={() => onExcluir(nome)}
                >
                  <IconeLixeira />
                </button>
              </div>
            </li>
          )
        })}
      </ul>

      <p className="dica">A ordem daqui é a ordem dos filtros. Só dá para excluir uma categoria vazia.</p>
    </Folha>
  )
}
