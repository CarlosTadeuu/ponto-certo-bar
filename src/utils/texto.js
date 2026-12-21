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
