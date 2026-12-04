import cenaExterna from '../assets/cena-externa.webp'
import cenaInterna from '../assets/cena-interna.webp'
import cenaBalcao from '../assets/cena-balcao.webp'
import mesaExtra from '../assets/mesa-extra.png'
import { LUGARES } from './lugares.js'

// Troque aqui pelo nome do seu bar
export const NOME_DO_BAR = 'Ponto Certo Bar'

// As 3 áreas do bar. Os textos e números seguem o Figma.
export const AMBIENTES = [
  {
    id: 'externa',
    numero: '01',
    nome: 'Externa',
    marcador: 'Na calçada',
    cena: cenaExterna,
    lugares: LUGARES.externa,
    tipo: 'Mesa',
    tipoPlural: 'Mesas',
    feminino: true,
    escalaPessoa: 3, // tamanho dos bonecos
    escalaItem: 1.25, // tamanho das comidas na mesa
    posicoesItens: [[-12, 2], [10, 0], [-1, 7]],
    // quadro de giz da calçada: o quadro do desenho é um pouco torto,
    // então a "matriz" entorta o texto do mesmo jeito (x, y do canto e inclinação)
    placa: { matriz: [1, 0.3235, -0.158, 1, 32, 360], largura: 34, altura: 76 },
  },
  {
    id: 'interna',
    numero: '02',
    nome: 'Interna',
    marcador: 'Aqui dentro',
    cena: cenaInterna,
    extra: mesaExtra,
    lugares: LUGARES.interna,
    tipo: 'Mesa',
    tipoPlural: 'Mesas',
    feminino: true,
    escalaPessoa: 3,
    escalaItem: 1.25,
    posicoesItens: [[-12, 1], [10, -1], [-1, 6]],
  },
  {
    id: 'balcao',
    numero: '03',
    nome: 'Balcão',
    marcador: 'No balcão',
    cena: cenaBalcao,
    lugares: LUGARES.balcao,
    tipo: 'Lugar',
    tipoPlural: 'Lugares',
    feminino: false,
    escalaPessoa: 4,
    escalaItem: 1.75,
    posicoesItens: [[0, 0], [-11, -13]],
  },
]
