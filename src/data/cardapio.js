// ─────────────────────────────────────────────────────────────
// CARDÁPIO DO PONTO CERTO BAR
// Copiado do cardápio de verdade do bar (fotos de 04/12/2026).
// Depois, tudo se muda pela tela "Cardápio" do app.
//
// Cada produto: { id, nome, descricao, preco, categoria, sprite, foto }
// - id:     nome curto e único, sem espaço (não muda nunca)
// - preco:  em reais. 0 = a foto não mostrava o preço (aparece "Sem preço")
// - sprite: o desenho em pixel art (veja data/sprites.js)
// ─────────────────────────────────────────────────────────────

export const CATEGORIAS_INICIAIS = ['Cervejas', 'Doses e drinks', 'Sem álcool', 'Porções', 'Pratos e caldos', 'Café e lanches']

// Atalho para escrever os produtos de uma categoria sem repetir tudo:
// [id, nome, preço, desenho, descrição]
function produtos(categoria, lista) {
  return lista.map(([id, nome, preco, sprite, descricao]) => ({ id, nome, descricao, preco, categoria, sprite, foto: null }))
}

export const CARDAPIO_INICIAL = [
  ...produtos('Cervejas', [
    ['brahma-600', 'Brahma 600ml', 9.9, 'garrafa', 'Garrafa de 600ml.'],
    ['skol-600', 'Skol 600ml', 9.9, 'garrafa', 'Garrafa de 600ml.'],
    ['antarctica-600', 'Antarctica 600ml', 9.9, 'garrafa', 'Garrafa de 600ml.'],
    ['itaipava-600', 'Itaipava 600ml', 5.5, 'garrafa', 'Garrafa de 600ml.'],
    ['a-outra-600', 'A Outra 600ml', 0, 'garrafa', 'Garrafa de 600ml.'],
    ['skin-zero-600', 'Skin 0% 600ml', 0, 'garrafa', 'Garrafa de 600ml, sem álcool.'],
    ['brahma-latao', 'Brahma Latão', 6.9, 'lata', 'Latão de 473ml.'],
    ['skol-latao', 'Skol Latão', 6.9, 'lata', 'Latão de 473ml.'],
    ['caracu-lata', 'Caracu Lata', 6.9, 'lata', 'Lata de 350ml.'],
    ['brahma-300', 'Brahma 300ml', 4, 'litrinho', 'Litrinho de 300ml.'],
    ['brahma-zero-lata', 'Brahma 0% Lata', 6.9, 'lata', 'Lata de 350ml, sem álcool.'],
    ['long-neck', 'Long Neck', 9, 'longneck', 'Garrafinha de 330ml.'],
  ]),
  ...produtos('Doses e drinks', [
    ['dose-vale-verde', 'Vale Verde', 12, 'drinks', 'Dose de cachaça.'],
    ['dose-51', 'Cachaça 51', 4, 'drinks', 'Dose de cachaça.'],
    ['dose-salinas', 'Salinas', 6.9, 'drinks', 'Dose de cachaça.'],
    ['dose-seleta', 'Seleta', 6.9, 'drinks', 'Dose de cachaça.'],
    ['dose-ypioca-ouro', 'Ypióca Ouro', 0, 'drinks', 'Dose de cachaça.'],
    ['dose-da-casa', 'Dose da Casa', 3, 'drinks', 'Dose da cachaça da casa.'],
    ['conhaque-dreher', 'Dreher', 5.5, 'drinks', 'Dose de conhaque.'],
    ['conhaque-domecq', 'Domecq', 6.9, 'drinks', 'Dose de conhaque.'],
    ['conhaque-presidente', 'Presidente', 4.5, 'drinks', 'Dose de conhaque.'],
    ['conhaque-sao-joao', 'São João da Barra', 5, 'drinks', 'Dose de conhaque.'],
    ['whisky-white-horse', 'White Horse', 16.9, 'drinks', 'Dose de whisky.'],
    ['whisky-old-eight', 'Old Eight', 16.9, 'drinks', 'Dose de whisky.'],
    ['jurubeba', 'Jurubeba', 5, 'drinks', 'Dose de aperitivo.'],
    ['paratudo', 'Paratudo', 4.5, 'drinks', 'Dose de aperitivo.'],
    ['selvagem', 'Selvagem', 4.5, 'drinks', 'Dose de aperitivo.'],
    ['vinho', 'Vinho', 6, 'drinks', 'Dose de vinho.'],
    ['vodka', 'Vodka', 9.9, 'drinks', 'Dose de vodka.'],
    ['caipirinha', 'Caipirinha', 10.9, 'drinks', 'Cachaça, limão e açúcar.'],
    ['caipirissima', 'Caipiríssima', 11.9, 'drinks', 'Rum, limão e açúcar.'],
    ['caipivodka', 'Caipivodka', 12.9, 'drinks', 'Vodka, limão e açúcar.'],
    ['campari', 'Campari', 13.9, 'drinks', 'Dose de Campari.'],
    ['cuba-libre', 'Cuba Libre', 0, 'drinks', 'Rum, refrigerante de cola e limão.'],
    ['martini', 'Martini', 0, 'drinks', 'Dose de Martini.'],
    ['ice', 'Ice', 4.5, 'longneck', 'Bebida ice gelada.'],
  ]),
  ...produtos('Sem álcool', [
    ['coca-2l', 'Coca-Cola 2L', 14.9, 'refriGarrafa', 'Garrafa de 2 litros.'],
    ['refri-2l', 'Refrigerante 2L', 12.9, 'refriGarrafa', 'Garrafa de 2 litros.'],
    ['refri-1l', 'Refrigerante 1L', 7.9, 'refriGarrafa', 'Garrafa de 1 litro.'],
    ['coca-lata', 'Coca-Cola Lata', 6.5, 'refri', 'Lata de 350ml.'],
    ['refri-lata', 'Refrigerante Lata', 6.5, 'refri', 'Lata de 350ml.'],
    ['refri-ks', 'Refrigerante KS', 5, 'refriGarrafa', 'Garrafinha de vidro.'],
    ['refri-mini', 'Refri Mini', 3.3, 'refri', 'Tamanho mini.'],
    ['coca-600', 'Coca-Cola 600ml', 7.9, 'refriGarrafa', 'Garrafa de 600ml.'],
    ['agua', 'Água', 2.5, 'agua', 'Água sem gás.'],
    ['agua-gasosa', 'Água Gasosa', 3.9, 'agua', 'Água com gás.'],
    ['agua-1l', 'Água 1L', 4.9, 'agua', 'Garrafa de 1 litro.'],
    ['agua-tonica', 'Água Tônica', 6.5, 'refri', 'Tônica gelada.'],
    ['suco-lata', 'Suco Lata', 6.5, 'suco', 'Lata, vários sabores.'],
    ['tampico', 'Tampico', 6.5, 'suco', 'Bebida de fruta.'],
    ['red-bull', 'Red Bull', 11.9, 'energetico', 'Energético em lata.'],
    ['energetico', 'Energético', 11.9, 'energetico', 'Energético em lata.'],
  ]),
  ...produtos('Porções', [
    ['carne-sol-mandioca', 'Carne de Sol com Mandioca', 49.9, 'porcao', 'Porção.'],
    ['carne-sol-mandioca-fritas', 'Carne de Sol com Mandioca e Fritas', 55.9, 'porcao', 'Porção.'],
    ['contra-file-acebolado', 'Contra Filé Acebolado', 38.9, 'porcao', 'Porção.'],
    ['contra-file-fritas', 'Contra Filé com Fritas', 49.9, 'porcao', 'Porção.'],
    ['contra-file-mandioca', 'Contra Filé com Mandioca', 49.9, 'porcao', 'Porção.'],
    ['figado-acebolado', 'Fígado Acebolado / Jiló', 27.9, 'porcao', 'Porção.'],
    ['frango-passarinho', 'Frango a Passarinho', 0, 'porcao', 'Porção.'],
    ['fritas', 'Fritas', 17.9, 'batata', 'Porção de batata frita.'],
    ['mandioca', 'Mandioca', 16.9, 'batata', 'Porção de mandioca.'],
    ['linguica-mandioca', 'Linguiça com Mandioca', 36.9, 'porcao', 'Porção.'],
    ['torresmo-mandioca', 'Torresmo com Mandioca', 0, 'porcao', 'Porção.'],
    ['torresmo-barriga', 'Torresmo de Barriga', 29.9, 'porcao', 'Porção.'],
    ['pasteis-12', 'Pastéis (12 un.)', 30, 'pastel', 'Porção com 12 pastéis.'],
    ['salaminho', 'Salaminho', 30, 'porcao', 'Porção.'],
    ['tilapia-palito', 'Filé de Tilápia a Palito', 45.9, 'porcao', 'Porção.'],
  ]),
  ...produtos('Pratos e caldos', [
    ['prato-do-dia', 'Prato do dia', 25, 'pratoDoDia', 'Almoço caseiro que muda todo dia.'],
    ['caldo-feijao', 'Caldo de Feijão', 15.9, 'caldo', 'Servido bem quente.'],
    ['caldo-mandioca', 'Caldo de Mandioca', 15.9, 'caldo', 'Servido bem quente.'],
    ['caldo-feijao-branco', 'Caldo de Feijão Branco c/ Dobradinha', 17.9, 'caldo', 'Somente às sextas-feiras.'],
  ]),
  ...produtos('Café e lanches', [
    ['cafe', 'Café', 2, 'cafe', 'Cafezinho.'],
    ['cafe-leite', 'Café com Leite', 3, 'cafe', 'Café com leite.'],
    ['pao-de-queijo', 'Pão de Queijo', 4.5, 'paoDeQueijo', 'Pão de queijo mineiro.'],
    ['pastel', 'Pastel', 2.5, 'pastel', 'Unidade.'],
    ['bolinho-feijao', 'Bolinho de Feijão', 0, 'salgado', 'Unidade.'],
    ['salgado', 'Salgado', 5, 'salgado', 'Salgados variados.'],
    ['espeto-frango', 'Espeto de Frango', 6.5, 'salgado', 'Unidade.'],
    ['bala', 'Bala / Doce', 1, 'bala', 'Balas, chicletes e doces.'],
    ['cigarro', 'Cigarro', 2, 'cigarro', 'Preço da unidade.'],
  ]),
]

// ─────────────────────────────────────────────────────────────
// ATUALIZAÇÃO DO CARDÁPIO ANTIGO (o de exemplo, antes das fotos)
// Na primeira vez que o app novo abre num celular, ele junta:
// o cardápio de verdade + o que a pessoa criou ou mudou no antigo.
// ─────────────────────────────────────────────────────────────

// Produtos de exemplo antigos que o cardápio de verdade substitui
const SUBSTITUIDOS = ['cerveja-600', 'litrinho', 'cerveja-lata', 'dose', 'caipirinha', 'caipivodka', 'refri', 'suco', 'agua', 'file-fritas', 'figado-jilo', 'peixe', 'caldo', 'salgado']
const CATEGORIAS_ANTIGAS = ['Cervejas', 'Drinks', 'Sem álcool', 'Porções', 'Pratos', 'Caldos', 'Salgados', 'Outros']
// nome antigo da categoria → nome novo
const CATEGORIA_NOVA = {
  Drinks: 'Doses e drinks',
  Pratos: 'Pratos e caldos',
  Caldos: 'Pratos e caldos',
  Salgados: 'Café e lanches',
  Outros: 'Café e lanches',
}

export function juntarCardapioAntigo(antigo) {
  if (!Array.isArray(antigo)) return CARDAPIO_INICIAL
  const mantidos = antigo
    .filter((produto) => produto && typeof produto.id === 'string' && !SUBSTITUIDOS.includes(produto.id))
    .map((produto) => ({ ...produto, categoria: CATEGORIA_NOVA[produto.categoria] ?? produto.categoria }))
  // se a pessoa mudou um produto que continua (ex.: o preço do Cigarro), vale o dela
  const novos = CARDAPIO_INICIAL.map((produto) => mantidos.find((m) => m.id === produto.id) ?? produto)
  // e os produtos que ela mesma criou vão para o fim
  const criados = mantidos.filter((m) => !CARDAPIO_INICIAL.some((produto) => produto.id === m.id))
  return [...novos, ...criados]
}

export function juntarCategoriasAntigas(antigas) {
  if (!Array.isArray(antigas)) return CATEGORIAS_INICIAIS
  // as categorias que a pessoa criou continuam no fim
  const criadas = antigas.filter(
    (nome) => typeof nome === 'string' && !CATEGORIAS_ANTIGAS.includes(nome) && !CATEGORIAS_INICIAIS.includes(nome),
  )
  return [...CATEGORIAS_INICIAIS, ...criadas]
}

// Os botões do filtro: ['Todos', 'Bebidas', 'Porções', ...]
// mostrarVazias = false → esconde categoria sem produto (na mesa não faz sentido mostrar)
export function categoriasParaFiltro(categorias, cardapio, mostrarVazias = false) {
  const usadas = new Set(cardapio.map((produto) => produto.categoria))
  const lista = categorias.filter((categoria) => mostrarVazias || usadas.has(categoria))
  // se algum produto tiver uma categoria que não está na lista, ela aparece no fim
  const soltas = [...usadas].filter((categoria) => !categorias.includes(categoria))
  return ['Todos', ...lista, ...soltas]
}

// Confere o nome de uma categoria nova. Devolve '' se estiver tudo certo.
export function validarCategoria(nome, existentes) {
  if (!nome) return 'Digite um nome para a categoria.'
  if (nome.length > 20) return 'Use no máximo 20 letras.'
  if (nome.toLowerCase() === 'todos') return '"Todos" já é o botão que mostra tudo.'
  if (existentes.some((c) => c.toLowerCase() === nome.toLowerCase())) return 'Essa categoria já existe.'
  return ''
}
