import { PRATO_DO_DIA } from './sprites.js'

// Almoço de cada dia da semana. A posição na lista é o dia que o
// JavaScript devolve em new Date().getDay(): 0 = domingo ... 6 = sábado.
// "placa" são as linhas escritas no quadro de giz da calçada.
export const ALMOCOS = [
  { dia: 'Domingo', nome: 'Tropeiro', sprite: 'tropeiro', placa: ['TROPEIRO'] },
  { dia: 'Segunda', nome: 'Tropeiro', sprite: 'tropeiro', placa: ['TROPEIRO'] },
  { dia: 'Terça', nome: 'Frango com Quiabo', sprite: 'frangoQuiabo', placa: ['FRANGO', 'COM', 'QUIABO'] },
  { dia: 'Quarta', nome: 'Rabada com Batata', sprite: 'rabada', placa: ['RABADA', 'COM', 'BATATA'] },
  { dia: 'Quinta', nome: 'Galinhada', sprite: 'galinhada', placa: ['GALINHADA'] },
  { dia: 'Sexta', nome: 'Feijão Branco com Dobradinha', sprite: 'dobradinha', placa: ['FEIJÃO', 'BRANCO C/', 'DOBRADINHA'] },
  { dia: 'Sábado', nome: 'Feijoada', sprite: 'feijoada', placa: ['FEIJOADA'] },
]

// O almoço de hoje, pelo relógio do celular ou do computador
export function almocoDoDia(agora = Date.now()) {
  return ALMOCOS[new Date(agora).getDay()]
}

// Troca o desenho "Prato do dia" pelo desenho do almoço de hoje
export function desenhoDoProduto(sprite, agora = Date.now()) {
  return sprite === PRATO_DO_DIA ? almocoDoDia(agora).sprite : sprite
}
