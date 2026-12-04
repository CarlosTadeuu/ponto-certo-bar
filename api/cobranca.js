import { randomUUID } from 'node:crypto'
import { chamarMercadoPago, conferirSenha, responderErro } from './_mercadopago.js'

// GET  /api/cobranca?id=ORD...            → como está a cobrança
// POST /api/cobranca?id=ORD...&acao=cancelar → tira a cobrança da maquininha
export default async function handler(req, res) {
  if (!conferirSenha(req, res)) return
  const id = String(req.query.id ?? '')
  if (!/^[A-Za-z0-9_-]+$/.test(id)) return res.status(400).json({ erro: 'id inválido.' })

  if (req.method === 'POST' && req.query.acao === 'cancelar') {
    const resultado = await chamarMercadoPago(`/v1/orders/${id}/cancel`, { metodo: 'POST', chaveUnica: randomUUID() })
    if (!resultado.ok) return responderErro(res, resultado)
    return res.status(200).json({ status: resultado.dados?.status ?? 'canceled' })
  }

  const resultado = await chamarMercadoPago(`/v1/orders/${id}`)
  if (!resultado.ok) return responderErro(res, resultado)
  res.status(200).json({ status: resultado.dados.status, detalhe: resultado.dados.status_detail })
}
