// ─────────────────────────────────────────────────────────────
// AJUDANTE DAS FUNÇÕES /api (roda na Vercel, NÃO no celular)
// O arquivo começa com "_", então a Vercel não cria uma rota para ele.
//
// Duas variáveis ficam guardadas na Vercel (Settings → Environment Variables):
// - MP_ACCESS_TOKEN: a chave secreta da sua conta do Mercado Pago
// - SENHA_DO_APP:    uma senha sua, para só o seu app usar estas funções
// ─────────────────────────────────────────────────────────────

const API = 'https://api.mercadopago.com'

// Limpa o token: tira espaços, aspas e um "Bearer " colado sem querer
function tokenLimpo() {
  return (process.env.MP_ACCESS_TOKEN ?? '')
    .trim()
    .replace(/^["']|["']$/g, '')
    .replace(/^Bearer\s+/i, '')
    .trim()
}

// Confere a senha que o app mandou. Se estiver errada, já responde o erro.
export function conferirSenha(req, res) {
  const senhaCerta = process.env.SENHA_DO_APP
  if (!process.env.MP_ACCESS_TOKEN || !senhaCerta) {
    res.status(500).json({ erro: 'Falta configurar MP_ACCESS_TOKEN e SENHA_DO_APP na Vercel.' })
    return false
  }
  if (req.headers['x-senha-do-app'] !== senhaCerta.trim()) {
    res.status(401).json({ erro: 'Senha do app errada.' })
    return false
  }
  // o Access Token de verdade começa com APP_USR- (produção) ou TEST- (teste)
  const token = tokenLimpo()
  if (!/^(APP_USR|TEST)-/.test(token)) {
    res.status(500).json({
      erro: `O MP_ACCESS_TOKEN na Vercel não parece um Access Token: ele deve começar com APP_USR- (o seu começa com "${token.slice(0, 4)}…").`,
    })
    return false
  }
  // a Public Key também começa com APP_USR-, mas parece um código em 5 blocos
  if (/^(APP_USR|TEST)-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(token)) {
    res.status(500).json({
      erro: 'O MP_ACCESS_TOKEN na Vercel é a Public Key. Copie o Access Token (o mais comprido) no lugar dela.',
    })
    return false
  }
  return true
}

// Faz um pedido para a API do Mercado Pago com a chave secreta
export async function chamarMercadoPago(caminho, { metodo = 'GET', corpo, chaveUnica } = {}) {
  const cabecalhos = {
    Authorization: `Bearer ${tokenLimpo()}`,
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
