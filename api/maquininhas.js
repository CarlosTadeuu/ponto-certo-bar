import { chamarMercadoPago, conferirSenha, responderErro } from './_mercadopago.js'

// GET /api/maquininhas → lista as maquininhas Point da sua conta
export default async function handler(req, res) {
  if (!conferirSenha(req, res)) return
  const resultado = await chamarMercadoPago('/terminals/v1/list?limit=50&offset=0')
  if (!resultado.ok) return responderErro(res, resultado)

  const lista = resultado.dados?.data?.terminals ?? []
  res.status(200).json({
    maquininhas: lista.map((t) => ({ id: t.id, modo: t.operating_mode })),
  })
}
