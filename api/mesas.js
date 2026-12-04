import { abrirBanco, CHAVES, ehCampoDeMesa, hashParaObjeto, lerHash, salvarComRevisao, tamanho } from './_banco.js'
import { conferirSenhaDoApp } from './_seguranca.js'

// GET  /api/mesas → todas as mesas e a revisão de cada uma
// POST /api/mesas { campo: 'externa:1', rev, mesa } → salva UMA mesa
export default async function handler(req, res) {
  if (!conferirSenhaDoApp(req, res)) return
  const redis = abrirBanco(res)
  if (!redis) return

  if (req.method === 'GET') {
    const [mesas, revs] = await redis.pipeline().hgetall(CHAVES.mesas).hgetall(CHAVES.mesasRev).exec()
    return res.status(200).json({
      mesas: lerHash(mesas),
      revs: Object.fromEntries(Object.entries(hashParaObjeto(revs)).map(([campo, rev]) => [campo, Number(rev)])),
    })
  }

  if (req.method !== 'POST') return res.status(405).json({ erro: 'Use GET ou POST.' })
  const { campo, rev, mesa } = req.body ?? {}
  if (!ehCampoDeMesa(campo) || !Number.isInteger(rev) || !Array.isArray(mesa?.pedidos) || tamanho(mesa) > 50000) {
    return res.status(400).json({ erro: 'Mesa inválida.' })
  }
  const resultado = await salvarComRevisao(redis, {
    chave: CHAVES.mesas,
    chaveRev: CHAVES.mesasRev,
    campo,
    rev,
    valor: mesa,
    versao: 'mesas',
  })
  // 409 = "conflito": o outro celular mudou esta mesa antes. Vai junto a versão do banco.
  if (!resultado.salvo) return res.status(409).json({ rev: resultado.rev, mesa: resultado.valor })
  res.status(200).json({ rev: resultado.rev, versao: resultado.versao })
}
