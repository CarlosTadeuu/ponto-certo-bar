// ─────────────────────────────────────────────────────────────
// ONDE FICA CADA MESA NO DESENHO
// Todas as medidas são em pixels da imagem da cena (393 x 520),
// igual ao frame do Figma. O app estica tudo junto com a imagem.
//
// area:     retângulo que recebe o toque  [x, y, largura, altura]
// tampo:    ponto onde aparecem as comidas e bebidas  [x, y]
// etiqueta: ponto onde fica a plaquinha com o número  [x, y]
// etiquetaLivre: (opcional) outro ponto para quando o lugar está livre
// assentos: ponto do quadril de cada cliente sentado
//   pose:     'lado' | 'frente' | 'costas'
//   espelhar: vira o boneco para o outro lado
//   linhas:   desenha só as primeiras linhas (cliente atrás da mesa)
// ─────────────────────────────────────────────────────────────

export const LARGURA_CENA = 393
export const ALTURA_CENA = 520

export const LUGARES = {
  // Na calçada, as mesas da DIREITA são as ímpares (1, 3, 5)
  // e as da ESQUERDA são as pares (2, 4, 6), igual no bar.
  externa: [
    { id: 1, area: [228, 124, 104, 68], tampo: [281, 145], etiqueta: [281, 117], assentos: [
      { x: 244, y: 166, pose: 'lado' },
      { x: 315, y: 166, pose: 'lado', espelhar: true },
    ] },
    { id: 2, area: [104, 124, 110, 68], tampo: [162, 144], etiqueta: [162, 116], assentos: [
      { x: 124, y: 166, pose: 'lado' },
      { x: 195, y: 166, pose: 'lado', espelhar: true },
    ] },
    { id: 3, area: [228, 194, 126, 78], tampo: [290, 214], etiqueta: [290, 187], assentos: [
      { x: 249, y: 236, pose: 'lado' },
      { x: 330, y: 238, pose: 'lado', espelhar: true },
    ] },
    { id: 4, area: [74, 194, 126, 78], tampo: [141, 213], etiqueta: [141, 186], assentos: [
      { x: 96, y: 236, pose: 'lado' },
      { x: 179, y: 238, pose: 'lado', espelhar: true },
    ] },
    { id: 5, area: [230, 274, 140, 90], tampo: [301, 297], etiqueta: [301, 269], assentos: [
      { x: 254, y: 322, pose: 'lado' },
      { x: 344, y: 322, pose: 'lado', espelhar: true },
    ] },
    { id: 6, area: [52, 274, 142, 90], tampo: [126, 298], etiqueta: [126, 270], assentos: [
      { x: 77, y: 321, pose: 'lado' },
      { x: 169, y: 322, pose: 'lado', espelhar: true },
    ] },
  ],

  interna: [
    { id: 1, area: [4, 214, 100, 98], tampo: [60, 238], etiqueta: [52, 206], assentos: [
      { x: 40, y: 272, pose: 'costas' },
      { x: 90, y: 246, pose: 'frente', linhas: 12 },
    ] },
    { id: 2, area: [104, 166, 92, 96], tampo: [155, 194], etiqueta: [148, 162], assentos: [
      { x: 126, y: 228, pose: 'costas' },
      { x: 182, y: 202, pose: 'frente', linhas: 12 },
    ] },
    { id: 3, area: [196, 128, 88, 94], tampo: [238, 156], etiqueta: [230, 124], assentos: [
      { x: 214, y: 188, pose: 'costas' },
      { x: 262, y: 162, pose: 'frente', linhas: 12 },
    ] },
    { id: 4, area: [248, 252, 110, 104], tampo: [307, 284], etiqueta: [300, 250], assentos: [
      { x: 278, y: 316, pose: 'costas' },
      { x: 338, y: 292, pose: 'frente', linhas: 12 },
    ] },
    // a 5ª mesa não existe no desenho do Figma: ela é a imagem "mesa-extra.png"
    { id: 5, area: [116, 316, 108, 104], tampo: [172, 346], etiqueta: [165, 312], extra: { x: 105, y: 296, largura: 132, altura: 128 }, assentos: [
      { x: 143, y: 378, pose: 'costas' },
      { x: 203, y: 354, pose: 'frente', linhas: 12 },
    ] },
  ],

  balcao: [
    { id: 1, area: [144, 182, 50, 134], tampo: [228, 222], etiqueta: [170, 168], etiquetaLivre: [170, 224], assentos: [{ x: 170, y: 236, pose: 'lado' }] },
    { id: 2, area: [194, 252, 46, 142], tampo: [268, 292], etiqueta: [210, 238], etiquetaLivre: [210, 294], assentos: [{ x: 210, y: 306, pose: 'lado' }] },
    { id: 3, area: [236, 330, 50, 144], tampo: [305, 328], etiqueta: [254, 316], etiquetaLivre: [254, 372], assentos: [{ x: 254, y: 384, pose: 'lado' }] },
  ],
}
