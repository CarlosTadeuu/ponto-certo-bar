// Teclado do celular × botões
//
// O problema: com o teclado aberto na busca, tocar num botão tira o foco do campo.
// O teclado fecha, a tela se mexe no meio do toque e às vezes o clique se perde
// (aí era preciso tocar de novo, já com o teclado fechado).
//
// A solução: no onMouseDown do botão, cancelar a troca de foco. O campo continua
// com o foco, a tela não se mexe e o clique funciona logo no primeiro toque.
export function naoTirarFoco(evento) {
  evento.preventDefault()
}

// Fecha o teclado de propósito, DEPOIS que o botão já fez o que tinha que fazer.
// Só mexe se alguém estiver digitando num campo de texto.
export function fecharTeclado() {
  const campo = document.activeElement
  if (campo?.tagName === 'INPUT' || campo?.tagName === 'TEXTAREA') campo.blur()
}
