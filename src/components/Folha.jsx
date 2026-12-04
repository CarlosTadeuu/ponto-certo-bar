import { useEffect, useId, useRef } from 'react'
import { IconeFechar } from './Icones.jsx'

// "Folha" é a janela que sobe de baixo (bottom sheet), comum em apps de celular.
// Fecha no X, tocando fora dela ou apertando Esc.
export default function Folha({ marcador, titulo, aoFechar, rodape, children }) {
  const idTitulo = useId()
  const botaoFechar = useRef(null)
  const fechar = useRef(aoFechar)

  useEffect(() => {
    fechar.current = aoFechar
  })

  useEffect(() => {
    const focoAnterior = document.activeElement
    botaoFechar.current?.focus()
    document.body.classList.add('sem-rolagem')
    const teclado = (evento) => {
      if (evento.key === 'Escape') fechar.current()
    }
    window.addEventListener('keydown', teclado)
    return () => {
      document.body.classList.remove('sem-rolagem')
      window.removeEventListener('keydown', teclado)
      focoAnterior?.focus?.()
    }
  }, [])

  return (
    <div className="folha-fundo" onClick={() => fechar.current()}>
      <section
        className="folha"
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        onClick={(evento) => evento.stopPropagation()}
      >
        <div className="folha-alca" aria-hidden="true" />
        <header className="folha-topo">
          <div>
            <p className="marcador">{marcador}</p>
            <h2 id={idTitulo} className="folha-titulo">
              {titulo}
            </h2>
          </div>
          <button ref={botaoFechar} type="button" className="botao-fechar" onClick={() => fechar.current()} aria-label="Fechar">
            <IconeFechar />
          </button>
        </header>
        <div className="folha-corpo">{children}</div>
        {rodape && <footer className="folha-rodape">{rodape}</footer>}
      </section>
    </div>
  )
}
