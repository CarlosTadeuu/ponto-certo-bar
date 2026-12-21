// Deixa o texto fácil de comparar numa busca:
// "Pão de Queijo" → "pao de queijo" (sem acento e minúsculo)
export function semAcento(texto) {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

// Separa um texto em palavras simples, sem acento, sem pontuação e em minúsculas:
// "Coca-Cola 2L" → ["coca", "cola", "2l"]
function palavrasDe(texto) {
  return semAcento(texto).split(/[^a-z0-9]+/).filter(Boolean)
}

// Dá uma nota para o produto: quanto MENOR, mais em cima ele aparece. null = não combina.
// Cada palavra digitada precisa ser o COMEÇO de uma palavra do produto
// (no nome, na descrição ou na categoria). Assim "coca 2" acha "Coca-Cola 2L",
// e "ks" acha "Coca-Cola KS", mas não acha "Doses e drinks".
//   0 → o nome começa com o que foi digitado ("coca" → Coca-Cola KS)
//   1 → achou tudo no nome, mas no meio dele ("ks" → Coca-Cola KS)
//   2 → precisou da descrição ou da categoria ("cachaca" → Vale Verde, "Dose de cachaça.")
export function notaDaBusca(produto, busca) {
  const digitadas = palavrasDe(busca)
  if (digitadas.length === 0) return null
  const doNome = palavrasDe(produto.nome ?? '')
  const doResto = palavrasDe(`${produto.descricao ?? ''} ${produto.categoria ?? ''}`)
  const algumaComeca = (palavras, digitada) => palavras.some((palavra) => palavra.startsWith(digitada))

  let tudoNoNome = true
  for (const digitada of digitadas) {
    if (algumaComeca(doNome, digitada)) continue
    if (!algumaComeca(doResto, digitada)) return null // essa palavra não aparece em lugar nenhum
    tudoNoNome = false
  }
  if (!tudoNoNome) return 2
  return doNome[0]?.startsWith(digitadas[0]) ? 0 : 1
}

export function combinaComBusca(produto, busca) {
  return notaDaBusca(produto, busca) !== null
}

// Os produtos que combinam com a busca, do mais parecido para o menos parecido.
// Se dois tiverem a mesma nota, vem antes o que mais vendeu ("vendidos": id → quantidade)
// e, depois, vale a ordem do cardápio.
export function buscarProdutos(produtos, busca, vendidos = new Map()) {
  const qtd = (produto) => vendidos.get(produto.id) ?? 0
  return produtos
    .map((produto, posicao) => ({ produto, posicao, nota: notaDaBusca(produto, busca) }))
    .filter((item) => item.nota !== null)
    .sort((a, b) => a.nota - b.nota || qtd(b.produto) - qtd(a.produto) || a.posicao - b.posicao)
    .map((item) => item.produto)
}

// Frase que aparece embaixo da busca: "3 produtos para “brahma”"
export function resultadoDaBusca(quantidade, busca) {
  const termo = busca.trim()
  if (quantidade === 0) return `Nada encontrado para “${termo}”.`
  return `${quantidade} ${quantidade === 1 ? 'produto' : 'produtos'} para “${termo}”`
}

// "heineken 600" → "Heineken 600" (só a primeira letra vira maiúscula)
export function primeiraMaiuscula(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}
