// Ícones simples desenhados em SVG (sem emoji)

export function IconeFechar() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
    </svg>
  )
}

// Cartão: mesa com cobrança esperando na maquininha
export function IconeCartao() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
      <rect x="1.5" y="3.5" width="13" height="9" rx="1" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M1.5 6.75h13" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}

// Estrela dos "Mais vendidos"
export function IconeEstrela() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 1.5l2 4.3 4.7.5-3.5 3.2 1 4.6L8 11.8 3.8 14.1l1-4.6L1.3 6.3 6 5.8z" fill="currentColor" />
    </svg>
  )
}

export function IconeLupa() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}

// O mesmo desenho do "Adicionar foto" do Figma
export function IconeImagem({ tamanho = 26 }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 26 26" fill="none" aria-hidden="true">
      <rect x="3" y="4" width="20" height="18" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="9" cy="10" r="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M4 19l6-6 4 4 3-3 5 5" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  )
}

export function IconeEsquerda() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}

export function IconeDireita() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}

export function IconeAbrir() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3 6l5 5 5-5" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}

export function IconeSubir() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M8 13V3M3.5 7.5L8 3l4.5 4.5" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}

export function IconeDescer() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M8 3v10M3.5 8.5L8 13l4.5-4.5" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}

export function IconeLapis() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M10.5 2.5l3 3L6 13H3v-3l7.5-7.5zM9 4l3 3" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  )
}

export function IconeLixeira() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2.5 4.5h11M6.5 4.5V2.5h3v2M4 4.5l.8 9h6.4l.8-9M6.8 7v4M9.2 7v4" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

export function IconeDesfazer() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M3 4h5a2.5 2.5 0 010 5H5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M5 1.5L2.5 4 5 6.5" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}
