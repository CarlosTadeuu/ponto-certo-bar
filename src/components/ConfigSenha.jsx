import { useState } from 'react'

// Aba Admin → Senha do app (a mesma SENHA_DO_APP da Vercel).
// Fica salva neste celular e serve para o banco de dados e para a maquininha.
export default function ConfigSenha({ senha, onSalvar }) {
  const [trocando, setTrocando] = useState(!senha)
  const [texto, setTexto] = useState('')

  if (!trocando) {
    return (
      <section className="admin-secao config-maquininha" aria-labelledby="titulo-senha">
        <div className="cardapio-cabeca">
          <h3 id="titulo-senha">Senha do app</h3>
          <span>Salva ✓</span>
        </div>
        <p className="admin-nota">
          A senha está salva neste celular.{' '}
          <button type="button" className="botao-texto" onClick={() => setTrocando(true)}>
            Trocar
          </button>
        </p>
      </section>
    )
  }

  function salvar(evento) {
    evento.preventDefault()
    if (!texto.trim()) return
    onSalvar(texto.trim())
    setTexto('')
    setTrocando(false)
  }

  return (
    <form className="admin-secao config-maquininha" aria-labelledby="titulo-senha" onSubmit={salvar}>
      <div className="cardapio-cabeca">
        <h3 id="titulo-senha">Senha do app</h3>
        <span>{senha ? 'Trocando' : 'Falta'}</span>
      </div>
      <p className="admin-nota">É a SENHA_DO_APP que você pôs na Vercel. Serve para o banco de dados e a maquininha.</p>
      <label className="campo">
        <span>Senha do app</span>
        <input
          type="password"
          value={texto}
          onChange={(evento) => setTexto(evento.target.value)}
          autoComplete="off"
          placeholder="Digite a senha"
        />
      </label>
      <button type="submit" className="botao-secundario" disabled={!texto.trim()}>
        Salvar senha
      </button>
    </form>
  )
}
