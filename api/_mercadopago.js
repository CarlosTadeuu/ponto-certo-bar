// ─────────────────────────────────────────────────────────────
// AJUDANTE DAS FUNÇÕES /api (roda na Vercel, NÃO no celular)
// O arquivo começa com "_", então a Vercel não cria uma rota para ele.
//
// Duas variáveis ficam guardadas na Vercel (Settings → Environment Variables):
// - MP_ACCESS_TOKEN: a chave secreta da sua conta do Mercado Pago
// - SENHA_DO_APP:    uma senha sua, para só o seu app usar estas funções
// ─────────────────────────────────────────────────────────────

const API = 'https://api.mercadopago.com'

// Confere a senha que o app mandou. Se estiver errada, já responde o erro.
export function conferirSenha(req, res) {
  const senhaCerta = process.env.SENHA_DO_APP
  if (!process.env.MP_ACCESS_TOKEN || !senhaCerta) {
    res.status(500).json({ erro: 'Falta configurar MP_ACCESS_TOKEN e SENHA_DO_APP na Vercel.' })
    return false
  }
  if (req.headers['x-senha-do-app'] !== senhaCerta) {
    res.status(401).json({ erro: 'Senha do app errada.' })
    return false
  }
  return true
}

// Faz um pedido para a API do Mercado Pago com a chave secreta
export async function chamarMercadoPago(caminho, { metodo = 'GET', corpo, chaveUnica } = {}) {
  const cabecalhos = {
    Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`,
    'Content-Type': 'application/json',
  }
  // a "chave única" evita cobrar duas vezes se o pedido for repetido
  if (chaveUnica) cabecalhos['X-Idempotency-Key'] = chaveUnica

  const resposta = await fetch(API + caminho, {
    method: metodo,
    headers: cabecalhos,
    body: corpo ? JSON.stringify(corpo) : undefined,
  })
  const texto = await resposta.text()
  let dados = null
  try {
    dados = texto ? JSON.parse(texto) : null
  } catch {
    dados = { message: texto }
  }
  return { ok: resposta.ok, status: resposta.status, dados }
}

// Devolve o erro do Mercado Pago de um jeito fácil de ler no app
export function responderErro(res, resultado) {
  const d = resultado.dados ?? {}
  const detalhe = d.errors?.[0]?.message ?? d.message ?? d.error ?? 'Erro desconhecido'
  res.status(resultado.status || 500).json({ erro: `Mercado Pago: ${detalhe}` })
}
