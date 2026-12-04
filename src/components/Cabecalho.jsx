import { NOME_DO_BAR } from '../data/ambientes.js'

// Topo de todas as telas, igual ao Figma:
// "01 / NA CALÇADA"      hora
// Ponto Certo Bar        • ABERTO
export default function Cabecalho({ marcador, hora, selo }) {
  return (
    <header className="cabecalho">
      <div className="cabecalho-linha">
        <p className="marcador">{marcador}</p>
        <p className="cabecalho-hora">{hora}</p>
      </div>
      <div className="cabecalho-linha">
        <h1 className="nome-do-bar">{NOME_DO_BAR}</h1>
        <p className="selo">{selo}</p>
      </div>
    </header>
  )
}
