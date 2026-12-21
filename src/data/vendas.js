import { mesmoDia } from '../utils/tempo.js'

// ─────────────────────────────────────────────────────────────
// CONTAS DA TELA ADMIN
// Cada conta fechada fica salva assim:
// { id, area: 'externa', lugar: 3, itens: [...], subtotal, taxa, total, fechadoEm }
// e cada item: { produtoId, nome, sprite, preco, qtd }
// (contas fechadas antes da tela Admin existir não têm "itens")
// ─────────────────────────────────────────────────────────────

// Só as contas fechadas num dia
export function contasDoDia(fechamentos, dia) {
  return fechamentos.filter((conta) => mesmoDia(conta.fechadoEm, dia))
}

// Soma de várias contas: dinheiro, quantas contas, itens, serviço e média por conta
export function resumoDasContas(contas) {
  const total = contas.reduce((soma, conta) => soma + conta.total, 0)
  const servico = contas.reduce((soma, conta) => soma + (conta.taxa ?? 0), 0)
  const itens = contas.reduce((soma, conta) => soma + (conta.itens ?? []).reduce((q, item) => q + item.qtd, 0), 0)
  return {
    total,
    servico,
    itens,
    contas: contas.length,
    mediaPorConta: contas.length > 0 ? total / contas.length : 0,
  }
}

// Junta os itens de todas as contas por produto e ordena:
// quem vendeu mais unidades vem primeiro (empate: quem fez mais dinheiro).
export function maisVendidos(contas) {
  const porProduto = new Map()
  for (const conta of contas) {
    for (const item of conta.itens ?? []) {
      // o nome entra na chave porque o "Prato do dia" muda de nome todo dia
      const chave = `${item.produtoId}|${item.nome}`
      const linha = porProduto.get(chave) ?? {
        chave,
        produtoId: item.produtoId,
        nome: item.nome,
        sprite: item.sprite,
        qtd: 0,
        total: 0,
      }
      linha.qtd += item.qtd
      linha.total += item.preco * item.qtd
      porProduto.set(chave, linha)
    }
  }
  return [...porProduto.values()].sort(
    (a, b) => b.qtd - a.qtd || b.total - a.total || a.nome.localeCompare(b.nome),
  )
}

// Quantas unidades de cada produto do cardápio saíram nessas contas: Map(id do produto → quantidade).
// O "valor avulso" fica de fora, porque ele não é um produto do cardápio.
export function vendidosPorProduto(contas) {
  const vendidos = new Map()
  for (const conta of contas) {
    for (const item of conta.itens ?? []) {
      if (!item.produtoId || item.produtoId === 'avulso') continue
      vendidos.set(item.produtoId, (vendidos.get(item.produtoId) ?? 0) + item.qtd)
    }
  }
  return vendidos
}

// Os produtos do cardápio que mais saíram, do mais vendido para o menos (no máximo "quantos").
// Produto que não vendeu nada não entra. Empate: vale a ordem do cardápio.
export function destaquesDoCardapio(cardapio, vendidos, quantos = 6) {
  const qtd = (produto) => vendidos.get(produto.id) ?? 0
  return cardapio
    .filter((produto) => qtd(produto) > 0)
    .sort((a, b) => qtd(b) - qtd(a) || cardapio.indexOf(a) - cardapio.indexOf(b))
    .slice(0, quantos)
}

// Quanto entrou em cada forma de pagamento (crédito, débito, pix, dinheiro).
// Contas antigas, sem forma, entram em "Não informado".
export function totaisPorForma(contas, formas) {
  const linhas = formas.map((f) => ({ id: f.id, nome: f.nome, contas: 0, total: 0 }))
  const semForma = { id: 'nenhuma', nome: 'Não informado', contas: 0, total: 0 }
  for (const conta of contas) {
    const linha = linhas.find((l) => l.id === conta.forma) ?? semForma
    linha.contas += 1
    linha.total += conta.total
  }
  return semForma.contas > 0 ? [...linhas, semForma] : linhas
}
