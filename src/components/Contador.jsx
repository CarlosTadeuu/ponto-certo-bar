// Botões  −  2  +
export default function Contador({ valor, onMenos, onMais, rotulo, desativarMenos = false }) {
  return (
    <div className="contador" role="group" aria-label={rotulo}>
      <button type="button" onClick={onMenos} disabled={desativarMenos} aria-label={`Diminuir ${rotulo}`}>
        −
      </button>
      <span>{valor}</span>
      <button type="button" onClick={onMais} aria-label={`Aumentar ${rotulo}`}>
        +
      </button>
    </div>
  )
}
