import { useState } from 'react'
import CampoDinheiro from './CampoDinheiro.jsx'

// Preço de um item do pedido (meia porção, desconto...).
// Enquanto a pessoa digita, o valor fica num "rascunho";
// quando ela sai do campo, o preço novo vai para o pedido.
export default function CampoPreco({ valor, onMudar, rotulo }) {
  const [rascunho, setRascunho] = useState(null) // centavos enquanto edita
  const centavos = rascunho ?? Math.round(valor * 100)

  function confirmar() {
    if (rascunho !== null && rascunho / 100 !== valor) onMudar(rascunho / 100)
    setRascunho(null)
  }

  return <CampoDinheiro centavos={centavos} onMudar={setRascunho} rotulo={rotulo} onBlur={confirmar} />
}
