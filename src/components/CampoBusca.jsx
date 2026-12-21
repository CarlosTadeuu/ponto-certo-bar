import { IconeFechar, IconeLupa } from './Icones.jsx'
import { naoTirarFoco } from '../utils/teclado.js'

// Campo de busca com a lupa e o "x" para apagar o que foi digitado.
// Usado em dois lugares: na janela da mesa e na aba Cardápio.
export default function CampoBusca({ valor, onMudar, placeholder, rotulo = 'Buscar produto' }) {
  return (
    <div className="busca">
      <IconeLupa />
      <input
        type="search"
        value={valor}
        onChange={(evento) => onMudar(evento.target.value)}
        // o "Enter" do teclado do celular só fecha o teclado
        onKeyDown={(evento) => evento.key === 'Enter' && evento.currentTarget.blur()}
        placeholder={placeholder}
        aria-label={rotulo}
        enterKeyHint="search"
        autoComplete="off"
      />
      {valor !== '' && (
        // naoTirarFoco: apaga o texto e o teclado continua aberto para a próxima busca
        <button type="button" className="busca-limpar" aria-label="Limpar busca" onMouseDown={naoTirarFoco} onClick={() => onMudar('')}>
          <IconeFechar />
        </button>
      )}
    </div>
  )
}
