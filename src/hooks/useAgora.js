import { useEffect, useState } from 'react'

// Devolve a hora atual e se atualiza sozinho (o relógio e o "há 12 min")
export function useAgora(intervalo = 30000) {
  const [agora, setAgora] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => setAgora(Date.now()), intervalo)
    return () => clearInterval(timer)
  }, [intervalo])

  return agora
}
