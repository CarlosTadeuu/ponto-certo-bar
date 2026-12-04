import { PRATO_DO_DIA } from './sprites.js'
import { almocoDoDia } from './almoco.js'
import { novoId } from '../utils/id.js'

// Transforma um produto do cardápio numa linha do pedido.
// O "Prato do dia" grava o almoço DAQUELE dia: se a mesa virar a noite,
// o pedido continua mostrando o prato certo.
export function linhaNova(produto, agora = Date.now()) {
  const almoco = produto.sprite === PRATO_DO_DIA ? almocoDoDia(agora) : null
  return {
    id: novoId('linha'),
    produtoId: produto.id,
    nome: almoco ? `${produto.nome} · ${almoco.nome}` : produto.nome,
    sprite: almoco ? almoco.sprite : produto.sprite,
    precoOriginal: produto.preco,
    preco: produto.preco,
    qtd: 1,
  }
}
