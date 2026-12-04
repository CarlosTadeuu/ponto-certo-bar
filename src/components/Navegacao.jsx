// Barra de baixo com as telas (as 4 do Figma + a Admin).
// A bolinha mostra quantas mesas estão ocupadas em cada área.
export const ABAS = [
  { id: 'externa', numero: '01', nome: 'Externa' },
  { id: 'interna', numero: '02', nome: 'Interna' },
  { id: 'balcao', numero: '03', nome: 'Balcão' },
  { id: 'cardapio', numero: '04', nome: 'Cardápio' },
  { id: 'admin', numero: '05', nome: 'Admin' },
]

export default function Navegacao({ aba, ocupadasPorArea, onTrocar }) {
  return (
    <nav className="navegacao" aria-label="Telas do app">
      {ABAS.map((item) => {
        const ativa = item.id === aba
        const ocupadas = ocupadasPorArea[item.id] ?? 0
        return (
          <button
            key={item.id}
            type="button"
            className={ativa ? 'aba ativa' : 'aba'}
            aria-current={ativa ? 'page' : undefined}
            onClick={() => onTrocar(item.id)}
          >
            <span className="aba-numero">{item.numero}</span>
            <span className="aba-nome">{item.nome}</span>
            {ocupadas > 0 && (
              <span className="aba-contador" title={`${ocupadas} ocupadas`}>
                {ocupadas}
              </span>
            )}
          </button>
        )
      })}
    </nav>
  )
}
