import { chamarMercadoPago, conferirSenha, responderErro } from './_mercadopago.js'

// POST /api/maquininha-modo  { terminalId, modo }
// modo 'PDV':        a maquininha só recebe as cobranças do app
// modo 'STANDALONE': modo normal, dá para digitar o valor na maquininha
// Depois de trocar, é preciso REINICIAR a maquininha.
const MODOS = ['PDV', 'STANDALONE']

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Use POST.' })
  if (!conferirSenha(req, res)) return
  const { terminalId, modo = 'PDV' } = req.body ?? {}
  if (!terminalId) return res.status(400).json({ erro: 'Falta o terminalId.' })
  if (!MODOS.includes(modo)) return res.status(400).json({ erro: 'Modo inválido.' })

  const resultado = await chamarMercadoPago('/terminals/v1/setup', {
    metodo: 'PATCH',
    corpo: { terminals: [{ id: terminalId, operating_mode: modo }] },
  })
  if (!resultado.ok) return responderErro(res, resultado)
  res.status(200).json({ ok: true, modo })
}
