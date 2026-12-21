import { naoTirarFoco } from '../utils/teclado.js'

// Botões "Todos · Porções · Bebidas" do Figma.
// quebrar = true → os botões descem para a linha de baixo em vez de rolar para o lado.
// children   → algo extra no fim da fila (ex.: o botão "+ Nova categoria").
export default function FiltroCategorias({ categorias, ativa, onEscolher, quebrar = false, children }) {
  return (
    <div className={quebrar ? 'chips quebra' : 'chips'} role="group" aria-label="Filtrar por categoria">
      {categorias.map((categoria) => (
        <button
          key={categoria}
          type="button"
          className="chip"
          aria-pressed={categoria === ativa}
          onMouseDown={naoTirarFoco} // funciona no 1º toque, mesmo com o teclado aberto
          onClick={() => onEscolher(categoria)}
        >
          {categoria}
        </button>
      ))}
      {children}
    </div>
  )
}
