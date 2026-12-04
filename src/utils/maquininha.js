// ─────────────────────────────────────────────────────────────
// MAQUININHA DO MERCADO PAGO (lado do celular)
// O celular NÃO fala direto com o Mercado Pago: ele chama as funções
// da pasta /api (que rodam na Vercel e guardam a chave secreta).
// ─────────────────────────────────────────────────────────────
import { lerSalvo } from '../hooks/useSalvo.js'
import { chamarApi, senhaSalva } from './servidor.js'

export const CHAVE_MAQUININHA = 'pontocerto:maquininha' // { terminalId }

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
  return salva?.terminalId && senhaSalva() ? salva : null
}

// A conversa com o servidor fica em utils/servidor.js
export { chamarApi }
