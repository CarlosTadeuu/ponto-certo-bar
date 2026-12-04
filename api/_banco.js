// ─────────────────────────────────────────────────────────────
// BANCO DE DADOS (Upstash Redis, criado pela Vercel → Storage)
// O arquivo começa com "_": a Vercel não cria uma rota para ele.
//
// O Redis guarda tudo como "chave → valor". Usamos estas chaves:
//   pc:versoes           contadores: mesas, cardapio, vendas, iniciado
//   pc:mesas             "externa:1" → JSON da mesa      (e pc:mesas:rev)
//   pc:docs              "cardapio"  → JSON do cardápio  (e pc:docs:rev)
//   pc:vendas:2026-12-04 id da conta → JSON da conta (uma chave por dia)
//
// "versoes" é o truque da sincronização: cada mudança soma 1 no contador.
// O celular pergunta só os contadores; se mudou, ele baixa de novo.
// ─────────────────────────────────────────────────────────────
import { Redis } from '@upstash/redis'

export const CHAVES = {
  versoes: 'pc:versoes',
  mesas: 'pc:mesas',
  mesasRev: 'pc:mesas:rev',
  docs: 'pc:docs',
  docsRev: 'pc:docs:rev',
  vendasDoDia: (dia) => `pc:vendas:${dia}`,
}

let cliente = null

// Devolve o banco. Se ele ainda não foi criado na Vercel, responde o erro.
export function abrirBanco(res) {
  // a Vercel cria estas variáveis sozinha quando você liga o Upstash ao projeto
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) {
    res.status(503).json({ erro: 'O banco ainda não foi criado na Vercel (Storage → Upstash Redis).' })
    return null
  }
  // automaticDeserialization: false → os valores voltam como texto e nós mesmos usamos JSON.parse
  cliente ??= new Redis({ url, token, automaticDeserialization: false })
  return cliente
}

// Salva só se ninguém mudou antes de você ("revisão" = quantas vezes já foi salvo).
// Se o outro celular salvou primeiro, NÃO salva e devolve o que está no banco,
// para o app refazer a mudança em cima da versão nova (assim nenhum pedido se perde).
// Roda dentro do Redis (Lua), então ninguém consegue salvar no meio.
const SALVAR_COM_REVISAO = `
local atual = redis.call('HGET', KEYS[2], ARGV[1]) or '0'
if atual ~= ARGV[2] then
  return {0, atual, redis.call('HGET', KEYS[1], ARGV[1]) or ''}
end
redis.call('HSET', KEYS[1], ARGV[1], ARGV[3])
local nova = redis.call('HINCRBY', KEYS[2], ARGV[1], 1)
local versao = redis.call('HINCRBY', KEYS[3], ARGV[4], 1)
return {1, tostring(nova), tostring(versao)}
`

export async function salvarComRevisao(redis, { chave, chaveRev, campo, rev, valor, versao }) {
  const [ok, a, b] = await redis.eval(SALVAR_COM_REVISAO, [chave, chaveRev, CHAVES.versoes], [
    campo,
    String(rev),
    JSON.stringify(valor),
    versao,
  ])
  if (Number(ok) === 1) return { salvo: true, rev: Number(a), versao: Number(b) }
  return { salvo: false, rev: Number(a), valor: b ? JSON.parse(b) : null }
}

// ── Conferências (para ninguém mandar lixo para o banco) ──
export const ehDia = (dia) => typeof dia === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dia)
export const ehId = (id) => typeof id === 'string' && /^[\w-]{1,80}$/.test(id)
export const ehCampoDeMesa = (campo) => typeof campo === 'string' && /^[a-z]{1,20}:\d{1,3}$/.test(campo)
export const tamanho = (valor) => JSON.stringify(valor ?? null).length

// O HGETALL devolve uma lista plana: [campo, valor, campo, valor, ...]
// Isto vira um objeto: { campo: valor }
export function hashParaObjeto(lista) {
  if (!Array.isArray(lista)) return lista ?? {}
  const objeto = {}
  for (let i = 0; i < lista.length; i += 2) objeto[lista[i]] = lista[i + 1]
  return objeto
}

// Transforma o "hash" do Redis em objetos (cada valor é um JSON)
export function lerHash(hash) {
  const resultado = {}
  for (const [campo, texto] of Object.entries(hashParaObjeto(hash))) {
    try {
      resultado[campo] = JSON.parse(texto)
    } catch {
      // valor estragado: ignora
    }
  }
  return resultado
}
