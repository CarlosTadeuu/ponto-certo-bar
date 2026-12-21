import { dinheiro, quantidadeDeItens, totalDoPedido } from '../utils/dinheiro.js'
import { tempoDesde } from '../utils/tempo.js'
import { IconeCartao } from './Icones.jsx'
import { chaveDaMesa } from '../hooks/useCobrancas.js'

// Fica no lugar da "Apresentação" do Figma: em vez da descrição,
// mostra o que importa no salão agora.
export default function ResumoArea({
  ambiente,
  mesas,
  naMaquininha = new Set(), // mesas com cobrança esperando na maquininha
  agora,
  fechadoHoje,
  contasHoje,
  exemplo,
  onAbrirMesa,
  onZerarExemplo,
  onVerVendas,
}) {
  const abertas = mesas.filter((mesa) => mesa.pedidos.length > 0)
  const livres = mesas.length - abertas.length
  const totalAberto = abertas.reduce((soma, mesa) => soma + totalDoPedido(mesa.pedidos), 0)
  const itens = abertas.reduce((soma, mesa) => soma + quantidadeDeItens(mesa.pedidos), 0)
  const maisAntiga = Math.min(...abertas.map((mesa) => mesa.abertaEm))

  // "ocupada/ocupadas" para mesa, "ocupado/ocupados" para lugar
  const flexao = (palavra, n) => `${palavra}${ambiente.feminino ? 'a' : 'o'}${n === 1 ? '' : 's'}`
  const contagem =
    abertas.length === 0
      ? `${mesas.length} ${ambiente.tipoPlural} · ${ambiente.feminino ? 'todas livres' : 'todos livres'}`
      : `${mesas.length} ${ambiente.tipoPlural} · ${abertas.length} ${flexao('ocupad', abertas.length)} · ${livres} ${livres === 1 ? 'livre' : 'livres'}`

  return (
    <section className="resumo" aria-label={`Resumo da área ${ambiente.nome.toLowerCase()}`}>
      <p className="marcador">{contagem}</p>

      {abertas.length > 0 ? (
        <>
          <h2 className="resumo-titulo">{dinheiro(totalAberto)}</h2>
          <p className="texto-suave">
            em aberto · {itens} {itens === 1 ? 'item' : 'itens'} · conta mais antiga: {tempoDesde(maisAntiga, agora)}
          </p>
          <ul className="resumo-mesas">
            {abertas.map((mesa) => (
              <li key={mesa.id}>
                <button type="button" className="chip-mesa" onClick={() => onAbrirMesa(mesa.id)}>
                  <span className="chip-mesa-nome">
                    {ambiente.tipo} {mesa.id}
                  </span>
                  <span className="chip-mesa-valor">{dinheiro(totalDoPedido(mesa.pedidos))}</span>
                  {naMaquininha.has(chaveDaMesa(ambiente.id, mesa.id)) ? (
                    <span className="chip-mesa-tempo chip-mesa-cobrando">
                      <IconeCartao /> na maquininha
                    </span>
                  ) : (
                    <span className="chip-mesa-tempo">{tempoDesde(mesa.abertaEm, agora)}</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <h2 className="resumo-titulo">Tudo livre por aqui.</h2>
          <p className="texto-suave">
            Toque {ambiente.feminino ? 'numa mesa' : 'num lugar'} no desenho para abrir um pedido.
          </p>
        </>
      )}

      <div className="resumo-rodape">
        {exemplo ? (
          <>
            <p className="rodape-rotulo">Mesas de exemplo para você testar</p>
            <button type="button" className="botao-amarelo" onClick={onZerarExemplo}>
              Zerar exemplo
            </button>
          </>
        ) : (
          <>
            <div className="rodape-dados">
              <p className="rodape-rotulo">
                Fechado hoje · {contasHoje} {contasHoje === 1 ? 'conta' : 'contas'}
              </p>
              <p className="rodape-valor">{dinheiro(fechadoHoje)}</p>
            </div>
            {/* leva para a aba Admin, com as vendas do dia */}
            <button type="button" className="botao-amarelo" onClick={onVerVendas}>
              Ver vendas →
            </button>
          </>
        )}
      </div>
    </section>
  )
}
