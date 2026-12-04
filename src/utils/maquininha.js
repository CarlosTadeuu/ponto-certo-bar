// ─────────────────────────────────────────────────────────────
// MAQUININHA DO MERCADO PAGO (lado do celular)
// O celular NÃO fala direto com o Mercado Pago: ele chama as funções
// da pasta /api (que rodam na Vercel e guardam a chave secreta).
// ─────────────────────────────────────────────────────────────
import { lerSalvo } from '../hooks/useSalvo.js'

export const CHAVE_MAQUININHA = 'pontocerto:maquininha' // { terminalId, senha }

export const FORMAS = [
  { id: 'credito', nome: 'Crédito' },
  { id: 'debito', nome: 'Débito' },
  { id: 'pix', nome: 'Pix' },
  { id: 'dinheiro', nome: 'Dinheiro' },
]
export const nomeDaForma = (id) => FORMAS.find((f) => f.id === id)?.nome ?? 'Não informado'

// Como a cobrança pode terminar (status da "order" do Mercado Pago)
export const PAGO = 'processed'
export const NAO_PAGO = ['canceled', 'expired', 'failed', 'refunded']

export function maquininhaSalva() {
  const salva = lerSalvo(CHAVE_MAQUININHA)
  return salva?.terminalId && salva?.senha ? salva : null
}

// Chama uma função da pasta /api e devolve a resposta já em objeto
export async function chamarApi(caminho, { metodo = 'GET', corpo, senha } = {}) {
  let resposta
  try {
    resposta = await fetch(caminho, {
      method: metodo,
      headers: { 'Content-Type': 'application/json', 'X-Senha-Do-App': senha ?? maquininhaSalva()?.senha ?? '' },
      body: corpo ? JSON.stringify(corpo) : undefined,
    })
  } catch {
    throw new Error('Sem internet ou servidor fora do ar.')
  }
  const dados = await resposta.json().catch(() => ({}))
  if (!resposta.ok) throw new Error(dados.erro ?? `Erro ${resposta.status}`)
  return dados
}
