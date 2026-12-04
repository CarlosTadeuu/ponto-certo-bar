import { abrirBanco, CHAVES, ehCampoDeMesa, tamanho } from './_banco.js'
import { conferirSenhaDoApp } from './_seguranca.js'

// POST /api/iniciar { mesas: { 'externa:1': mesa, ... }, cardapio, categorias }
// Só funciona UMA vez: quando o banco está vazio. É o primeiro celular
// que manda o cardápio e as mesas dele para o banco.
// (As vendas antigas vão depois, em pacotes, pelo /api/vendas.)
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Use POST.' })
  if (!conferirSenhaDoApp(req, res)) return
  const redis = abrirBanco(res)
  if (!redis) return

  const { mesas, cardapio, categorias } = req.body ?? {}
  const campos = Object.entries(mesas ?? {}).filter(([campo, mesa]) => ehCampoDeMesa(campo) && Array.isArray(mesa?.pedidos))
  if (!Array.isArray(cardapio) || !Array.isArray(categorias) || tamanho(cardapio) > 4_000_000) {
    return res.status(400).json({ erro: 'Dados inválidos.' })
  }

  // HSETNX só grava se ainda não existe: garante que só um celular inicia o banco
  const primeiro = await redis.hsetnx(CHAVES.versoes, 'iniciado', '1')
  if (!primeiro) return res.status(409).json({ erro: 'O banco já tem dados. Use "Conectar" para baixar.' })

  const lote = redis.pipeline()
  if (campos.length > 0) {
    lote.hset(CHAVES.mesas, Object.fromEntries(campos.map(([campo, mesa]) => [campo, JSON.stringify(mesa)])))
    lote.hset(CHAVES.mesasRev, Object.fromEntries(campos.map(([campo]) => [campo, '1'])))
  }
  lote.hset(CHAVES.docs, { cardapio: JSON.stringify({ cardapio, categorias }) })
  lote.hset(CHAVES.docsRev, { cardapio: '1' })
  lote.hincrby(CHAVES.versoes, 'mesas', 1)
  lote.hincrby(CHAVES.versoes, 'cardapio', 1)
  await lote.exec()
  res.status(200).json({ ok: true })
}
