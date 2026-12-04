import { chamarMercadoPago, conferirSenha, responderErro } from './_mercadopago.js'

// POST /api/maquininha-pdv  { terminalId }
// Põe a maquininha no "modo PDV": ela passa a receber as cobranças do app.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Use POST.' })
  if (!conferirSenha(req, res)) return
  const { terminalId } = req.body ?? {}
  if (!terminalId) return res.status(400).json({ erro: 'Falta o terminalId.' })

  const resultado = await chamarMercadoPago('/terminals/v1/setup', {
    metodo: 'PATCH',
    corpo: { terminals: [{ id: terminalId, operating_mode: 'PDV' }] },
  })
  if (!resultado.ok) return responderErro(res, resultado)
  res.status(200).json({ ok: true })
}
