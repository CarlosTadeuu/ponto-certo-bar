import { CARDAPIO_INICIAL } from './cardapio.js'
import { LUGARES } from './lugares.js'
import { linhaNova } from './pedido.js'

// Toda mesa começa com 1 pessoa (no "Pessoas" da mesa dá para aumentar).
export const PESSOAS_AO_ABRIR = 1

// Uma mesa guarda: os itens pedidos, quantas pessoas e a hora que abriu.
export function mesaVazia(lugar) {
  return { id: lugar.id, pedidos: [], pessoas: PESSOAS_AO_ABRIR, abertaEm: null }
}

export function criarMesasVazias() {
  return {
    externa: LUGARES.externa.map(mesaVazia),
    interna: LUGARES.interna.map(mesaVazia),
    balcao: LUGARES.balcao.map(mesaVazia),
  }
}

// Garante que existe uma mesa para cada lugar do desenho
// (útil se o que estava salvo no celular for de outra versão do app)
export function ajustarMesas(salvas) {
  const vazias = criarMesasVazias()
  if (!salvas || typeof salvas !== 'object') return vazias
  const resultado = {}
  for (const area of Object.keys(vazias)) {
    resultado[area] = vazias[area].map((vazia) => {
      const lista = Array.isArray(salvas[area]) ? salvas[area] : []
      const salva = lista.find((mesa) => mesa?.id === vazia.id)
      return salva && Array.isArray(salva.pedidos) ? { ...vazia, ...salva } : vazia
    })
  }
  return resultado
}

function linhaDeExemplo(produtoId, qtd) {
  const produto = CARDAPIO_INICIAL.find((p) => p.id === produtoId)
  return { ...linhaNova(produto), id: `exemplo-${produtoId}`, qtd }
}

// Na primeira vez, algumas mesas já começam abertas para você testar
export function criarMesasDeExemplo() {
  const agora = Date.now()
  const mesas = criarMesasVazias()
  const abrir = (area, id, pessoas, pedidos, minutosAtras) => {
    mesas[area] = mesas[area].map((mesa) =>
      mesa.id === id ? { ...mesa, pessoas, pedidos, abertaEm: agora - minutosAtras * 60000 } : mesa,
    )
  }
  abrir('externa', 1, 3, [linhaDeExemplo('brahma-600', 3), linhaDeExemplo('contra-file-fritas', 1)], 42)
  abrir('externa', 4, 2, [linhaDeExemplo('prato-do-dia', 2), linhaDeExemplo('refri-lata', 2)], 15)
  abrir('interna', 2, 4, [linhaDeExemplo('brahma-300', 4), linhaDeExemplo('figado-acebolado', 1)], 68)
  abrir('balcao', 1, 1, [linhaDeExemplo('brahma-600', 1), linhaDeExemplo('dose-51', 2)], 9)
  abrir('balcao', 3, 1, [linhaDeExemplo('caldo-feijao', 1), linhaDeExemplo('long-neck', 1)], 3)
  return mesas
}
