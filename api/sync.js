import { abrirBanco, CHAVES, hashParaObjeto } from './_banco.js'
import { conferirSenhaDoApp } from './_seguranca.js'

// GET /api/sync → os contadores de mudança. O app pergunta isto a cada poucos segundos.
// É só 1 comando no banco, por isso é barato.
export default async function handler(req, res) {
  if (!conferirSenhaDoApp(req, res)) return
  const redis = abrirBanco(res)
  if (!redis) return
  const versoes = hashParaObjeto(await redis.hgetall(CHAVES.versoes))
  res.status(200).json({
    iniciado: versoes.iniciado === '1',
    versoes: {
      mesas: Number(versoes.mesas ?? 0),
      cardapio: Number(versoes.cardapio ?? 0),
      vendas: Number(versoes.vendas ?? 0),
    },
  })
}
