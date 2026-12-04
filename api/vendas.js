import { abrirBanco, CHAVES, ehDia, ehId, lerHash, tamanho } from './_banco.js'
import { conferirSenhaDoApp } from './_seguranca.js'

// GET  /api/vendas?dias=2026-12-04,2026-12-03 → as contas fechadas nesses dias
// POST /api/vendas { salvar: [conta, ...] }       → guarda contas (cada uma traz o "dia")
// POST /api/vendas { apagar: [{ dia, id }, ...] } → apaga contas
export default async function handler(req, res) {
  if (!conferirSenhaDoApp(req, res)) return
  const redis = abrirBanco(res)
  if (!redis) return

  if (req.method === 'GET') {
    const dias = String(req.query.dias ?? '').split(',').filter(ehDia).slice(0, 10)
    if (dias.length === 0) return res.status(400).json({ erro: 'Informe os dias.' })
    const lote = redis.pipeline()
    for (const dia of dias) lote.hgetall(CHAVES.vendasDoDia(dia))
    const respostas = await lote.exec()
    const resultado = {}
    dias.forEach((dia, i) => {
      resultado[dia] = Object.values(lerHash(respostas[i]))
    })
    return res.status(200).json({ dias: resultado })
  }

  if (req.method !== 'POST') return res.status(405).json({ erro: 'Use GET ou POST.' })
  const salvar = Array.isArray(req.body?.salvar) ? req.body.salvar.slice(0, 300) : []
  const apagar = Array.isArray(req.body?.apagar) ? req.body.apagar.slice(0, 300) : []
  const validas = salvar.filter((c) => ehId(c?.id) && ehDia(c?.dia) && tamanho(c) < 20000)
  const paraApagar = apagar.filter((a) => ehId(a?.id) && ehDia(a?.dia))
  if (validas.length + paraApagar.length === 0) return res.status(400).json({ erro: 'Nada para salvar ou apagar.' })

  const lote = redis.pipeline()
  for (const conta of validas) lote.hset(CHAVES.vendasDoDia(conta.dia), { [conta.id]: JSON.stringify(conta) })
  for (const { dia, id } of paraApagar) lote.hdel(CHAVES.vendasDoDia(dia), id)
  lote.hincrby(CHAVES.versoes, 'vendas', 1)
  const respostas = await lote.exec()
  res.status(200).json({ ok: true, versao: Number(respostas.at(-1)) })
}
