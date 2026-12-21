import { randomUUID } from 'node:crypto'
import { chamarMercadoPago, conferirSenha, responderErro } from './_mercadopago.js'

// POST /api/cobrar  { terminalId, valor, forma, referencia }
// Manda a cobrança para a maquininha. forma: 'credito', 'debito' ou 'pix'.
// No Pix, a própria maquininha mostra o QR Code para o cliente.
const TIPO = { credito: 'credit_card', debito: 'debit_card', pix: 'qr' }
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Use POST.' })
  if (!conferirSenha(req, res)) return

  const { terminalId, valor, forma, referencia } = req.body ?? {}
  if (!terminalId || !(valor > 0)) return res.status(400).json({ erro: 'Falta a maquininha ou o valor.' })
  if (!TIPO[forma]) return res.status(400).json({ erro: 'Forma de pagamento inválida.' })

  const resultado = await chamarMercadoPago('/v1/orders', {
    metodo: 'POST',
    chaveUnica: randomUUID(),
    corpo: {
      type: 'point',
      external_reference: String(referencia ?? 'ponto-certo-bar').slice(0, 64),
      expiration_time: 'PT5M', // a cobrança some da maquininha em 5 minutos
      transactions: { payments: [{ amount: Number(valor).toFixed(2) }] }, // "24.50"
      config: {
        // seller_ticket: a maquininha imprime o comprovante (no Modo app, a outra opção é no_ticket, que não imprime)
        point: { terminal_id: terminalId, print_on_terminal: 'seller_ticket' },
        payment_method: { default_type: TIPO[forma] },
      },
      description: 'Ponto Certo Bar',
    },
  })
  if (!resultado.ok) return responderErro(res, resultado)
  res.status(200).json({ id: resultado.dados.id, status: resultado.dados.status })
}
