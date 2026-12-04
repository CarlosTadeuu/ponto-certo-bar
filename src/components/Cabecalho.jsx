import { NOME_DO_BAR } from '../data/ambientes.js'

// Topo de todas as telas, igual ao Figma:
// "01 / NA CALÇADA"      hora
// Ponto Certo Bar        • ABERTO
// Bolinha do banco de dados: verde = tudo igual nos celulares,
// amarela = mandando, vermelha = sem internet (as mudanças esperam na fila)
const SYNC = {
  ok: 'Sincronizado',
  enviando: 'Enviando para o banco',
  'sem-internet': 'Sem internet: as mudanças vão quando voltar',
  erro: 'Erro no banco de dados',
}

export default function Cabecalho({ marcador, hora, selo, sync }) {
  return (
    <header className="cabecalho">
      <div className="cabecalho-linha">
        <p className="marcador">{marcador}</p>
        <p className="cabecalho-hora">
          {sync && <span className={`sync sync-${sync}`} role="img" aria-label={SYNC[sync]} title={SYNC[sync]} />}
          {hora}
        </p>
      </div>
      <div className="cabecalho-linha">
        <h1 className="nome-do-bar">{NOME_DO_BAR}</h1>
        <p className="selo">{selo}</p>
      </div>
    </header>
  )
}
