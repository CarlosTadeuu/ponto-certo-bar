import { useState } from 'react'

const ESTADOS = {
  ok: 'Sincronizado',
  enviando: 'Enviando…',
  'sem-internet': 'Sem internet',
  erro: 'Erro',
  desligado: 'Desligado',
}

// Aba Admin → Banco de dados.
// Conecta ESTE celular ao banco. O primeiro celular manda os dados dele
// (cardápio, preços, mesas e vendas); os outros baixam do banco.
export default function ConfigBanco({ banco, senha, dadosDesteCelular }) {
  const [trabalhando, setTrabalhando] = useState(false)
  const [bancoVazio, setBancoVazio] = useState(false)
  const [mensagem, setMensagem] = useState('')

  async function conectar() {
    setTrabalhando(true)
    setMensagem('')
    try {
      const resultado = await banco.conectar(senha)
      if (resultado === 'vazio') setBancoVazio(true)
    } catch (erro) {
      setMensagem(erro.message)
    }
    setTrabalhando(false)
  }

  async function enviar() {
    setTrabalhando(true)
    setMensagem('')
    try {
      await banco.enviarEsteCelular(dadosDesteCelular())
      setBancoVazio(false)
    } catch (erro) {
      setMensagem(erro.message)
    }
    setTrabalhando(false)
  }

  return (
    <section className="admin-secao config-maquininha" aria-labelledby="titulo-banco">
      <div className="cardapio-cabeca">
        <h3 id="titulo-banco">Banco de dados</h3>
        <span>{ESTADOS[banco.ligado ? banco.estado : 'desligado']}</span>
      </div>

      {banco.ligado ? (
        <>
          <p className="admin-nota">
            Este celular está ligado ao banco: mesas, cardápio, preços e vendas ficam iguais em todos os celulares
            conectados.
          </p>
          {banco.mensagem && banco.estado !== 'ok' && (
            <p className="admin-nota" role="status">
              {banco.mensagem}
            </p>
          )}
          <div className="modos-maquininha">
            <button type="button" className="botao-secundario" onClick={banco.sincronizarAgora}>
              Sincronizar agora
            </button>
            <button type="button" className="botao-secundario" onClick={banco.desconectar}>
              Desconectar
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="admin-nota">
            Ligue o banco para você e seu pai verem as mesmas mesas, os mesmos preços e as mesmas vendas.
          </p>
          {!senha && <p className="admin-nota erro-texto">Primeiro salve a senha do app (logo acima).</p>}

          {bancoVazio ? (
            <div className="aviso-cobranca">
              <p>
                <strong>O banco está vazio.</strong> Este celular tem o cardápio e os preços certos? Se sim, os dados
                dele viram o começo do banco (mesas abertas, cardápio, preços e vendas).
              </p>
              <button type="button" className="botao-principal" disabled={trabalhando} onClick={enviar}>
                {trabalhando ? 'Enviando…' : 'Sim, enviar os dados deste celular'}
              </button>
              <button type="button" className="botao-texto" onClick={() => setBancoVazio(false)}>
                Agora não
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="botao-principal"
              disabled={!senha || trabalhando}
              onClick={conectar}
            >
              {trabalhando ? 'Conectando…' : 'Conectar este celular'}
            </button>
          )}
          <p className="admin-nota">
            Se o banco já tiver dados, as mesas, o cardápio e as vendas da última semana deste celular são trocados pelos
            do banco.
          </p>
        </>
      )}

      {mensagem && (
        <p className="admin-nota erro-texto" role="status">
          {mensagem}
        </p>
      )}
    </section>
  )
}
