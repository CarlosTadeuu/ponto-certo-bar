import { useRef, useState } from 'react'

// Campo de dinheiro igual ao de app de banco: os números entram pela direita.
// Digitando 1, 0, 0, 0 aparece: 0,01 → 0,10 → 1,00 → 10,00
// O valor fica guardado em CENTAVOS (número inteiro), assim não tem erro de vírgula.
// Ao tocar num campo que já tem preço, o primeiro número digitado começa do zero.
const formato = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function CampoDinheiro({ centavos, onMudar, rotulo, className = 'campo-preco', onBlur }) {
  const campo = useRef(null)
  const [substituir, setSubstituir] = useState(false) // true = ainda não digitou nada

  // o cursor fica sempre no fim, que é onde os números entram
  function cursorNoFim() {
    const el = campo.current
    if (!el) return
    requestAnimationFrame(() => el.setSelectionRange?.(el.value.length, el.value.length))
  }

  function mudou(evento) {
    const el = evento.target
    const antes = formato.format(centavos / 100) // o que estava escrito, ex.: "12,00"
    const digitosAntes = antes.replace(/\D/g, '') // "1200"
    const digitosDepois = el.value.replace(/\D/g, '')
    let digitos

    if (el.value.length > antes.length) {
      // a pessoa digitou: pega só o número novo (fica logo antes do cursor)
      const fim = el.selectionStart ?? el.value.length
      const novo = el.value.slice(fim - (el.value.length - antes.length), fim).replace(/\D/g, '')
      if (!novo) return // digitou algo que não é número
      // o número novo vai sempre para o fim; na 1ª tecla, começa do zero
      digitos = substituir || novo.length > 1 ? novo : digitosAntes + novo
    } else if (digitosDepois.length === digitosAntes.length - 1) {
      // apagou um número: sai sempre o último
      digitos = digitosAntes.slice(0, -1)
    } else {
      // selecionou tudo e escreveu por cima, ou apagou tudo
      digitos = digitosDepois
    }

    digitos = digitos.replace(/^0+/, '')
    if (digitos.length > 9) return // no máximo R$ 9.999.999,99
    setSubstituir(false)
    onMudar(Number(digitos || '0'))
    cursorNoFim()
  }

  return (
    <label className={substituir ? `${className} vai-substituir` : className}>
      <span aria-hidden="true">R$</span>
      <input
        ref={campo}
        inputMode="numeric"
        enterKeyHint="done"
        autoComplete="off"
        aria-label={rotulo}
        value={formato.format(centavos / 100)}
        onChange={mudou}
        onFocus={() => {
          setSubstituir(centavos > 0)
          cursorNoFim()
        }}
        onClick={cursorNoFim}
        onBlur={(evento) => {
          setSubstituir(false)
          onBlur?.(evento)
        }}
        onKeyDown={(evento) => {
          // Enter fecha o teclado (e não envia o formulário sem querer)
          if (evento.key === 'Enter') {
            evento.preventDefault()
            evento.currentTarget.blur()
          }
        }}
      />
    </label>
  )
}
