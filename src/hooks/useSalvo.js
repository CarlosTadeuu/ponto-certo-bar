import { useEffect, useState } from 'react'

// Lê um valor salvo no navegador. Devolve undefined se não tiver nada.
export function lerSalvo(chave) {
  try {
    const salvo = localStorage.getItem(chave)
    return salvo === null ? undefined : JSON.parse(salvo)
  } catch {
    return undefined // sem acesso ao localStorage
  }
}

// Funciona igual ao useState, mas guarda o valor no navegador (localStorage).
// Assim, se a página recarregar, as mesas continuam abertas NESTE celular.
// Se o navegador não deixar salvar, o app continua funcionando normalmente.
export function useSalvo(chave, valorInicial, ajustar = (valor) => valor) {
  const [valor, setValor] = useState(() => {
    let inicial = lerSalvo(chave)
    if (inicial === undefined) {
      inicial = typeof valorInicial === 'function' ? valorInicial() : valorInicial
    }
    return ajustar(inicial)
  })

  useEffect(() => {
    try {
      localStorage.setItem(chave, JSON.stringify(valor))
    } catch {
      // cheio ou bloqueado: os dados ficam só na memória
    }
  }, [chave, valor])

  return [valor, setValor]
}
