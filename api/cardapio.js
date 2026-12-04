import { abrirBanco, CHAVES, salvarComRevisao, tamanho } from './_banco.js'
import { conferirSenhaDoApp } from './_seguranca.js'

// GET  /api/cardapio → { cardapio, categorias, rev }
// POST /api/cardapio { rev, cardapio, categorias } → salva o cardápio inteiro
export default async function handler(req, res) {
  if (!conferirSenhaDoApp(req, res)) return
  const redis = abrirBanco(res)
  if (!redis) return

  if (req.method === 'GET') {
    const [texto, rev] = await redis.pipeline().hget(CHAVES.docs, 'cardapio').hget(CHAVES.docsRev, 'cardapio').exec()
    const doc = texto ? JSON.parse(texto) : null
    return res.status(200).json({
      cardapio: doc?.cardapio ?? null,
      categorias: doc?.categorias ?? null,
      ops: doc?.ops ?? [],
      rev: Number(rev ?? 0),
    })
  }

  if (req.method !== 'POST') return res.status(405).json({ erro: 'Use GET ou POST.' })
  const { rev, cardapio, categorias } = req.body ?? {}
  // "ops": os números das últimas mudanças (para não repetir uma mudança)
  const ops = Array.isArray(req.body?.ops) ? req.body.ops.filter((op) => typeof op === 'string').slice(-30) : []
  // 4 MB: a Vercel não aceita pedidos maiores que 4,5 MB (as fotos contam aqui)
  if (!Number.isInteger(rev) || !Array.isArray(cardapio) || !Array.isArray(categorias) || tamanho(cardapio) > 4_000_000) {
    return res.status(400).json({ erro: 'Cardápio inválido ou grande demais (muitas fotos?).' })
  }
  const resultado = await salvarComRevisao(redis, {
    chave: CHAVES.docs,
    chaveRev: CHAVES.docsRev,
    campo: 'cardapio',
    rev,
    valor: { cardapio, categorias, ops },
    versao: 'cardapio',
  })
  if (!resultado.salvo) {
    return res.status(409).json({
      rev: resultado.rev,
      cardapio: resultado.valor?.cardapio ?? null,
      categorias: resultado.valor?.categorias ?? null,
      ops: resultado.valor?.ops ?? [],
    })
  }
  res.status(200).json({ rev: resultado.rev, versao: resultado.versao })
}
