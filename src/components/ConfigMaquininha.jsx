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

  // PDV = só recebe cobranças do app · STANDALONE = modo normal (digita na maquininha)
  async function trocarModo(terminalId, modo) {
    setMensagem('')
    try {
      await chamarApi('/api/maquininha-modo', { metodo: 'POST', corpo: { terminalId, modo }, senha })
      setMensagem(
        modo === 'PDV'
          ? 'Pronto! Agora REINICIE a maquininha: ela vai receber as cobranças do app.'
          : 'Pronto! Agora REINICIE a maquininha: ela volta a aceitar valor digitado.',
      )
      setLista((atual) => atual?.map((m) => (m.id === terminalId ? { ...m, modo } : m)) ?? atual)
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
        <>
          <p className="admin-nota">
            Usando a maquininha <strong>…{salva.terminalId.slice(-8)}</strong>.{' '}
            <button type="button" className="botao-texto" onClick={() => setSalva(null)}>
              Desligar
            </button>
          </p>
          <div className="modos-maquininha">
            <button type="button" className="botao-secundario" onClick={() => trocarModo(salva.terminalId, 'PDV')}>
              Modo app
            </button>
            <button
              type="button"
              className="botao-secundario"
              onClick={() => trocarModo(salva.terminalId, 'STANDALONE')}
            >
              Modo normal
            </button>
          </div>
          <p className="admin-nota">
            <strong>Modo app:</strong> a maquininha só recebe as cobranças do app. <strong>Modo normal:</strong> dá
            para digitar o valor nela, como antes. Depois de trocar, reinicie a maquininha.
          </p>
        </>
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
            <span className="admin-nota"> · {m.modo === 'PDV' ? 'modo app ✓' : 'modo normal'}</span>
          </p>
          {m.modo !== 'PDV' ? (
            <button type="button" className="botao-linha" onClick={() => trocarModo(m.id, 'PDV')}>
              Ativar modo app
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
