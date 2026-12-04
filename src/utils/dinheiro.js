const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

// 12.5 → "R$ 12,50"
export function dinheiro(valor) {
  return reais.format(valor)
}

// Versão curta para as plaquinhas do mapa: 72 → "R$ 72"  ·  72.5 → "R$ 72,50"
export function dinheiroCurto(valor) {
  return Number.isInteger(valor) ? `R$ ${valor}` : dinheiro(valor)
}

// Arredonda para centavos: 1.2000000001 → 1.2
export function arredondar(valor) {
  return Math.round(valor * 100) / 100
}

// Meia porção: metade do preço, arredondada para centavos
export function metade(valor) {
  return Math.round(valor * 50) / 100
}

// Soma de um pedido: preço × quantidade de cada linha
export function totalDoPedido(pedidos) {
  return pedidos.reduce((soma, linha) => soma + linha.preco * linha.qtd, 0)
}

export function quantidadeDeItens(pedidos) {
  return pedidos.reduce((soma, linha) => soma + linha.qtd, 0)
}
