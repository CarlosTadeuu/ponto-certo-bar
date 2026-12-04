import { memo } from 'react'
import { PALETA } from '../data/sprites.js'

// Transforma um desenho de texto (veja data/sprites.js) em quadradinhos SVG.
// - escala: tamanho de cada pixel
// - cores:  troca cores da paleta (ex.: camisa de cada cliente)
// - x / y:  posição quando o sprite fica dentro de outro <svg> (a cena)
function PixelSprite({ desenho, cores, escala = 1, x, y, espelhar = false, linhas, className, titulo }) {
  const paleta = cores ? { ...PALETA, ...cores } : PALETA
  const visiveis = linhas ? desenho.slice(0, linhas) : desenho
  const largura = desenho[0].length
  const altura = visiveis.length

  const quadrados = []
  visiveis.forEach((linha, py) => {
    let px = 0
    while (px < largura) {
      const letra = linha[px]
      if (letra === '.') {
        px++
        continue
      }
      // junta pixels vizinhos da mesma cor num retângulo só (fica mais leve)
      let fim = px + 1
      while (fim < largura && linha[fim] === letra) fim++
      quadrados.push(<rect key={`${px}-${py}`} x={px} y={py} width={fim - px} height={1} fill={paleta[letra]} />)
      px = fim
    }
  })

  return (
    <svg
      x={x}
      y={y}
      width={largura * escala}
      height={altura * escala}
      viewBox={`0 0 ${largura} ${altura}`}
      shapeRendering="crispEdges"
      className={className}
      role={titulo ? 'img' : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
    >
      <g transform={espelhar ? `translate(${largura} 0) scale(-1 1)` : undefined}>{quadrados}</g>
    </svg>
  )
}

export default memo(PixelSprite)
