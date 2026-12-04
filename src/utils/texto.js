// Deixa o texto fácil de comparar numa busca:
// "Pão de Queijo" → "pao de queijo" (sem acento e minúsculo)
export function semAcento(texto) {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

// Confere se o produto combina com o que a pessoa digitou.
// Cada palavra digitada precisa aparecer no nome, na descrição ou na categoria:
// "coca 2" encontra "Coca-Cola 2L".
export function combinaComBusca(produto, busca) {
  const palavras = semAcento(busca).split(/\s+/).filter(Boolean)
  const onde = semAcento(`${produto.nome} ${produto.descricao ?? ''} ${produto.categoria}`)
  return palavras.every((palavra) => onde.includes(palavra))
}
