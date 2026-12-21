import PixelSprite from './PixelSprite.jsx'
import { PESSOAS, SPRITES, ESTILOS_PESSOA } from '../data/sprites.js'
import { LARGURA_CENA, ALTURA_CENA } from '../data/lugares.js'
import { almocoDoDia } from '../data/almoco.js'
import { dinheiro, dinheiroCurto, totalDoPedido } from '../utils/dinheiro.js'
import { IconeCartao } from './Icones.jsx'
import { chaveDaMesa } from '../hooks/useCobrancas.js'

// Converte pixels da imagem (393 x 520) em porcentagem,
// assim os botões acompanham a imagem em qualquer tamanho de tela.
const porcentoX = (x) => `${(x / LARGURA_CENA) * 100}%`
const porcentoY = (y) => `${(y / ALTURA_CENA) * 100}%`

// A cena tem 2 camadas:
// 1) um <svg> com o desenho do Figma + placa, clientes e comidas em pixel art
// 2) botões invisíveis em cima de cada mesa, com a plaquinha do número
// naMaquininha: chaves das mesas com cobrança esperando na maquininha ("externa:3")
export default function Cena({ ambiente, mesas, naMaquininha = new Set(), mesaAberta, agora, onAbrirMesa }) {
  const almoco = almocoDoDia(agora)
  const descricao = ambiente.placa
    ? `Desenho da área ${ambiente.nome.toLowerCase()} visto de cima. Na placa: almoço do dia, ${almoco.nome}`
    : `Desenho da área ${ambiente.nome.toLowerCase()} visto de cima`

  return (
    <div className="cena">
      <svg className="cena-desenho" viewBox={`0 0 ${LARGURA_CENA} ${ALTURA_CENA}`} role="img" aria-label={descricao}>
        <image href={ambiente.cena} width={LARGURA_CENA} height={ALTURA_CENA} />
        {ambiente.placa && <PlacaDoDia placa={ambiente.placa} almoco={almoco} />}
        {ambiente.lugares
          .filter((lugar) => lugar.extra)
          .map((lugar) => (
            <image
              key={`extra-${lugar.id}`}
              href={ambiente.extra}
              x={lugar.extra.x}
              y={lugar.extra.y}
              width={lugar.extra.largura}
              height={lugar.extra.altura}
            />
          ))}
        {ambiente.lugares.map((lugar) => (
          <Ocupacao key={lugar.id} ambiente={ambiente} lugar={lugar} mesa={mesas.find((m) => m.id === lugar.id)} />
        ))}
      </svg>

      {ambiente.lugares.map((lugar) => (
        <BotaoMesa
          key={lugar.id}
          ambiente={ambiente}
          lugar={lugar}
          mesa={mesas.find((m) => m.id === lugar.id)}
          cobrando={naMaquininha.has(chaveDaMesa(ambiente.id, lugar.id))}
          selecionada={mesaAberta === lugar.id}
          onAbrir={() => onAbrirMesa(lugar.id)}
        />
      ))}
    </div>
  )
}

// Quadro de giz da calçada com o almoço do dia.
// O texto é escrito num "papel" reto (34 x 76) e a matriz entorta
// esse papel para ficar em cima do quadro do desenho.
function PlacaDoDia({ placa, almoco }) {
  const { matriz, largura } = placa
  const meio = largura / 2
  // a maior palavra decide o tamanho da letra do prato inteiro
  const maior = Math.max(...almoco.placa.map((linha) => linha.length))
  const letra = Math.min(13, 31 / (maior * 0.33))
  const alturaLinha = letra * 0.95
  const primeira = 45 - ((almoco.placa.length - 1) * alturaLinha) / 2

  return (
    <g className="placa-giz" transform={`matrix(${matriz.join(' ')})`} aria-hidden="true">
      <text className="placa-titulo" x={meio} y={11}>
        ALMOÇO
      </text>
      <text className="placa-titulo" x={meio} y={18}>
        DO DIA
      </text>
      {almoco.placa.map((linha, i) => (
        <text key={linha} className="placa-prato" x={meio} y={primeira + i * alturaLinha} fontSize={letra}>
          {linha}
        </text>
      ))}
      <path className="placa-risco" d="M8 64.5 L26 64.5 M10.5 67.5 L23.5 67.5" />
    </g>
  )
}

function BotaoMesa({ ambiente, lugar, mesa, cobrando, selecionada, onAbrir }) {
  const [x, y, largura, altura] = lugar.area
  const ocupada = mesa.pedidos.length > 0
  const [ex, ey] = !ocupada && lugar.etiquetaLivre ? lugar.etiquetaLivre : lugar.etiqueta
  const total = totalDoPedido(mesa.pedidos)
  const nome = `${ambiente.tipo} ${lugar.id}`
  const classes = ['mesa', ocupada ? 'ocupada' : 'livre', selecionada ? 'selecionada' : ''].join(' ')

  return (
    <button
      type="button"
      className={classes}
      style={{ left: porcentoX(x), top: porcentoY(y), width: porcentoX(largura), height: porcentoY(altura) }}
      aria-label={
        ocupada
          ? `${nome}, ${ambiente.feminino ? 'ocupada' : 'ocupado'}, ${dinheiro(total)}${cobrando ? ', cobrando na maquininha' : ''}`
          : `${nome}, livre`
      }
      onClick={onAbrir}
    >
      <span
        className="etiqueta"
        style={{ left: `${((ex - x) / largura) * 100}%`, top: `${((ey - y) / altura) * 100}%` }}
      >
        <span className="etiqueta-numero">{lugar.id}</span>
        {cobrando && <IconeCartao />}
        {ocupada && <span className="etiqueta-valor">{dinheiroCurto(total)}</span>}
      </span>
    </button>
  )
}

// Clientes sentados + comidas na mesa (só aparece quando tem pedido)
function Ocupacao({ ambiente, lugar, mesa }) {
  if (!mesa || mesa.pedidos.length === 0) return null

  const quantos = Math.min(Math.max(mesa.pessoas, 1), lugar.assentos.length)
  const clientes = lugar.assentos.slice(0, quantos).map((assento, indice) => ({
    assento,
    estilo: escolherEstilo(`${ambiente.id}-${lugar.id}-${indice}-${mesa.abertaEm}`),
  }))
  // quem está de costas fica NA FRENTE da mesa, então é desenhado por último
  const deCostas = (c) => c.assento.pose === 'costas'
  const itens = itensParaMostrar(mesa.pedidos, ambiente.posicoesItens.length)
  const escala = ambiente.escalaItem
  const [tx, ty] = lugar.tampo

  return (
    <g className="ocupacao">
      {clientes
        .filter((c) => !deCostas(c))
        .map((c, i) => (
          <Cliente key={`atras-${i}`} {...c} escala={ambiente.escalaPessoa} />
        ))}
      {itens.map((linha, i) => {
        const [ox, oy] = ambiente.posicoesItens[i]
        return (
          <PixelSprite
            key={linha.id}
            desenho={SPRITES[linha.sprite] ?? SPRITES.prato}
            escala={escala}
            x={tx + ox - 8 * escala}
            y={ty + oy - 15 * escala}
          />
        )
      })}
      {clientes.filter(deCostas).map((c, i) => (
        <Cliente key={`frente-${i}`} {...c} escala={ambiente.escalaPessoa} />
      ))}
    </g>
  )
}

// Desenha um cliente sentado, com o quadril no ponto do assento
function Cliente({ assento, estilo, escala }) {
  const desenho = PESSOAS[assento.pose]
  const largura = desenho[0].length
  const quadrilX = assento.pose === 'lado' ? 4.5 : largura / 2
  const quadrilY = 13.5
  const x = assento.x - (assento.espelhar ? largura - quadrilX : quadrilX) * escala
  const y = assento.y - quadrilY * escala

  return (
    <PixelSprite
      desenho={desenho}
      cores={estilo}
      escala={escala}
      x={x}
      y={y}
      espelhar={assento.espelhar}
      linhas={assento.linhas}
    />
  )
}

// Os últimos itens diferentes que foram pedidos (no máximo "maximo").
// "Diferente" = outro desenho: dois pratos do dia iguais mostram um só.
function itensParaMostrar(pedidos, maximo) {
  const vistos = new Set()
  const lista = []
  for (let i = pedidos.length - 1; i >= 0 && lista.length < maximo; i--) {
    const linha = pedidos[i]
    if (vistos.has(linha.sprite)) continue
    vistos.add(linha.sprite)
    lista.push(linha)
  }
  return lista.reverse()
}

// Sempre o mesmo visual para o mesmo cliente (cabelo, pele, camisa)
function escolherEstilo(texto) {
  let soma = 0
  for (const letra of texto) soma = (soma * 31 + letra.charCodeAt(0)) >>> 0
  return ESTILOS_PESSOA[soma % ESTILOS_PESSOA.length]
}
