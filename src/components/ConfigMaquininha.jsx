import { useState } from 'react'
import { useSalvo } from '../hooks/useSalvo.js'
import { CHAVE_MAQUININHA, chamarApi } from '../utils/maquininha.js'

// Liga o app à maquininha Point do Mercado Pago (fica na aba Admin).
// 1) digite a senha do app (a mesma SENHA_DO_APP da Vercel)
// 2) procure as maquininhas da sua conta  3) escolha qual o app vai usar
export default function ConfigMaquininha() {
  const [salva, setSalva] = useSalvo(CHAVE_MAQUININHA, null)
  const [senha, setSenha] = useState(salva?.senha ?? '')
  const [lista, setLista] = useState(null)
  const [mensagem, setMensagem] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function procurar() {
    setCarregando(true)
    setMensagem('')
    try {
      const { maquininhas } = await chamarApi('/api/maquininhas', { senha })
      setLista(maquininhas)
      if (maquininhas.length === 0) setMensagem('Nenhuma maquininha Point encontrada nesta conta.')
    } catch (erro) {
      setMensagem(erro.message)
    }
    setCarregando(false)
  }

  async function ativarPdv(terminalId) {
    setMensagem('')
    try {
      await chamarApi('/api/maquininha-pdv', { metodo: 'POST', corpo: { terminalId }, senha })
      setMensagem('Pronto! Reinicie a maquininha para ela entrar no modo PDV.')
      setLista((atual) => atual.map((m) => (m.id === terminalId ? { ...m, modo: 'PDV' } : m)))
    } catch (erro) {
      setMensagem(erro.message)
    }
  }

  return (
    <section className="admin-secao config-maquininha" aria-labelledby="titulo-maquininha">
      <div className="cardapio-cabeca">
        <h3 id="titulo-maquininha">Maquininha Mercado Pago</h3>
        <span>{salva ? 'Ligada' : 'Desligada'}</span>
      </div>

      {salva && (
        <p className="admin-nota">
          Usando a maquininha <strong>…{salva.terminalId.slice(-8)}</strong>.{' '}
          <button type="button" className="botao-texto" onClick={() => setSalva(null)}>
            Desligar
          </button>
        </p>
      )}

      <label className="campo">
        <span>Senha do app</span>
        <input
          type="password"
          value={senha}
          onChange={(evento) => setSenha(evento.target.value)}
          autoComplete="off"
          placeholder="A SENHA_DO_APP que você pôs na Vercel"
        />
      </label>
      <button type="button" className="botao-secundario" disabled={!senha || carregando} onClick={procurar}>
        {carregando ? 'Procurando…' : 'Procurar maquininhas'}
      </button>

      {lista?.map((m) => (
        <div key={m.id} className="maquininha-item">
          <p>
            <strong>…{m.id.slice(-8)}</strong>
            <span className="admin-nota"> · modo {m.modo === 'PDV' ? 'PDV ✓' : m.modo}</span>
          </p>
          {m.modo !== 'PDV' ? (
            <button type="button" className="botao-linha" onClick={() => ativarPdv(m.id)}>
              Ativar modo PDV
            </button>
          ) : (
            <button
              type="button"
              className="botao-amarelo"
              onClick={() => {
                setSalva({ terminalId: m.id, senha })
                setMensagem('Maquininha ligada ao app!')
              }}
            >
              {salva?.terminalId === m.id ? 'Em uso' : 'Usar esta'}
            </button>
          )}
        </div>
      ))}

      {mensagem && (
        <p className="admin-nota" role="status">
          {mensagem}
        </p>
      )}
      <p className="admin-nota">Fica salvo só neste celular. Faça isso em cada celular que vai cobrar.</p>
    </section>
  )
}
