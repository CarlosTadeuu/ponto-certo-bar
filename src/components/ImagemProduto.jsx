import PixelSprite from './PixelSprite.jsx'
import { SPRITES } from '../data/sprites.js'
import { desenhoDoProduto } from '../data/almoco.js'

// Mostra a foto do produto (se alguém enviou) ou o desenho em pixel art.
// O desenho "Prato do dia" vira o almoço de hoje.
export default function ImagemProduto({ foto, sprite, tamanho = 48, nome }) {
  if (foto) {
    return <img className="foto-produto" src={foto} alt={nome ?? ''} width={tamanho} height={tamanho} />
  }
  const desenho = SPRITES[desenhoDoProduto(sprite)] ?? SPRITES.prato
  return <PixelSprite desenho={desenho} escala={tamanho / 16} titulo={nome} />
}
