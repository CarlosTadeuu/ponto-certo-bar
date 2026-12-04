import { useEffect, useState } from 'react'
import ImagemProduto from './ImagemProduto.jsx'
import { IconeAbrir, IconeDireita, IconeEsquerda, IconeLixeira } from './Icones.jsx'
import { AMBIENTES } from '../data/ambientes.js'
import ConfigBanco from './ConfigBanco.jsx'
import ConfigSenha from './ConfigSenha.jsx'
import ConfigMaquininha from './ConfigMaquininha.jsx'
import { contasDoDia, maisVendidos, resumoDasContas, totaisPorForma } from '../data/vendas.js'
import { FORMAS } from '../utils/maquininha.js'
import { salvarSenha, senhaSalva } from '../utils/servidor.js'
import { dinheiro } from '../utils/dinheiro.js'
import { dataCurta, horaDe, inicioDoDia, nomeDoDia, somarDias } from '../utils/tempo.js'

// Quantos produtos aparecem antes do botão "Ver todos"
const NO_TOPO = 5

const plural = (n, uma, varias) => (n === 1 ? uma : varias)

// Tela 05: o caixa do dia.
// Mostra quanto vendeu, o que mais saiu, cada conta fechada
// (item por item) e o botão para apagar vendas.
export default function TelaAdmin({ fechamentos, cardapio, agora, onApagar, banco, dadosDesteCelular }) {
  // ── 1. O que a tela lembra ──
  const [diasAtras, setDiasAtras] = useState(0) // 0 = hoje, 1 = ontem, 2 = anteontem...
  const [vendoTodos, setVendoTodos] = useState(false)
  const [confirmando, setConfirmando] = useState(false)
  const [senha, setSenha] = useState(senhaSalva()) // a senha do app, salva neste celular

  // ── 2. Contas e números do dia escolhido ──
  const dia = somarDias(inicioDoDia(agora), -diasAtras)
  const contas = contasDoDia(fechamentos, dia)
  const resumo = resumoDasContas(contas)
  const ranking = maisVendidos(contas)
  const naLista = vendoTodos ? ranking : ranking.slice(0, NO_TOPO)
  const maiorQtd = ranking.length > 0 ? ranking[0].qtd : 1
  const semItens = contas.filter((conta) => !conta.itens).length
  const maisNovasPrimeiro = [...contas].sort((a, b) => b.fechadoEm - a.fechadoEm)

  // total de cada área (Externa, Interna, Balcão)
  const areas = AMBIENTES.map((amb) => {
    const daArea = contas.filter((conta) => conta.area === amb.id)
    return { id: amb.id, nome: amb.nome, contas: daArea.length, total: resumoDasContas(daArea).total }
  })

  // não deixa voltar para antes da primeira venda guardada
  // (com o banco ligado, as vendas antigas vêm de lá: dá para voltar até 120 dias)
  const primeiroDia = banco.ligado
    ? somarDias(inicioDoDia(agora), -120)
    : fechamentos.length > 0
      ? inicioDoDia(Math.min(...fechamentos.map((conta) => conta.fechadoEm)))
      : dia

  // com o banco ligado, ao trocar de dia baixa as vendas daquele dia
  const { ligado, carregarDia } = banco
  useEffect(() => {
    if (ligado && diasAtras > 1) carregarDia(dia)
  }, [ligado, carregarDia, dia, diasAtras])

  // "de hoje", "de ontem" ou "do dia 02/12" (para os textos de apagar)
  const diaCurto = new Date(dia).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
  const deQualDia = diasAtras === 0 ? 'de hoje' : diasAtras === 1 ? 'de ontem' : `do dia ${diaCurto}`
  const asVendas = contas.length === 1 ? 'a venda' : `as ${contas.length} vendas`

  // ── 3. Ações ──
  function trocarDia(quantos) {
    setDiasAtras((n) => Math.max(0, n + quantos))
    setVendoTodos(false)
    setConfirmando(false)
  }

  function apagarDia() {
    onApagar(contas.map((conta) => conta.id))
    setConfirmando(false)
  }

  // "Mesa 3" ou "Lugar 2", e o nome da área
  function ondeFoi(conta) {
    const amb = AMBIENTES.find((a) => a.id === conta.area)
    return { lugar: `${amb?.tipo ?? 'Mesa'} ${conta.lugar}`, area: amb?.nome ?? conta.area }
  }

  // se o produto tem foto no cardápio, o ranking mostra a foto
  const fotoDe = (produtoId) => cardapio.find((produto) => produto.id === produtoId)?.foto

  // ── 4. O que aparece na tela ──
  return (
    <main className="admin">
      {/* escolher o dia */}
      <div className="admin-dias">
        <button
          type="button"
          className="botao-icone"
          aria-label="Dia anterior"
          disabled={dia <= primeiroDia}
          onClick={() => trocarDia(1)}
        >
          <IconeEsquerda />
        </button>
        <p className="admin-dia" aria-live="polite">
          <strong>{nomeDoDia(dia, agora)}</strong>
          <span>{diasAtras <= 1 ? dataCurta(dia) : `há ${diasAtras} dias`}</span>
        </p>
        <button
          type="button"
          className="botao-icone"
          aria-label="Próximo dia"
          disabled={diasAtras === 0}
          onClick={() => trocarDia(-1)}
        >
          <IconeDireita />
        </button>
      </div>

      {/* quanto vendeu */}
      <section className="admin-total" aria-label="Total vendido">
        <p className="marcador">Total vendido</p>
        <h2 className="admin-valor">{dinheiro(resumo.total)}</h2>
        {resumo.contas > 0 && (
          <p className="texto-suave">
            {resumo.contas} {plural(resumo.contas, 'conta', 'contas')}
            {resumo.itens > 0 && ` · ${resumo.itens} ${plural(resumo.itens, 'item', 'itens')}`}
            {` · média de ${dinheiro(resumo.mediaPorConta)} por conta`}
          </p>
        )}
        {resumo.servico > 0 && (
          <p className="texto-suave">Inclui {dinheiro(resumo.servico)} de serviço (10%)</p>
        )}
      </section>

      {contas.length === 0 ? (
        <div className="vazio">
          <p className="vazio-titulo">{diasAtras === 0 ? 'Nenhuma venda por enquanto.' : 'Nenhuma venda neste dia.'}</p>
          <p className="texto-suave">Quando você fechar a conta de uma mesa, ela aparece aqui com todos os itens.</p>
        </div>
      ) : (
        <>
          {/* quanto cada área vendeu */}
          <ul className="admin-areas" aria-label="Vendas por área">
            {areas.map((area) => (
              <li key={area.id} className="admin-area">
                <span className="admin-area-nome">{area.nome}</span>
                <span className="admin-area-valor">{dinheiro(area.total)}</span>
                <span className="admin-area-contas">
                  {area.contas} {plural(area.contas, 'conta', 'contas')}
                </span>
              </li>
            ))}
          </ul>

          {/* quanto entrou no crédito, débito, pix e dinheiro */}
          <ul className="admin-formas" aria-label="Vendas por forma de pagamento">
            {totaisPorForma(contas, FORMAS).map((linha) => (
              <li key={linha.id} className="admin-forma">
                <span>{linha.nome}</span>
                <span className="admin-forma-contas">
                  {linha.contas} {plural(linha.contas, 'conta', 'contas')}
                </span>
                <strong>{dinheiro(linha.total)}</strong>
              </li>
            ))}
          </ul>

          {/* o que mais vendeu */}
          <section className="admin-secao" aria-labelledby="titulo-mais-vendidos">
            <div className="cardapio-cabeca">
              <h3 id="titulo-mais-vendidos">Mais vendidos</h3>
              <span>Quantidade · Valor</span>
            </div>

            {ranking.length === 0 ? (
              <p className="admin-nota">
                {plural(contas.length, 'A conta deste dia foi fechada', 'As contas deste dia foram fechadas')} antes da
                tela Admin existir, então os itens não ficaram guardados.
              </p>
            ) : (
              <>
                <ol className="ranking">
                  {naLista.map((linha, posicao) => (
                    <li key={linha.chave} className="ranking-item">
                      <span className="ranking-posicao">{posicao + 1}</span>
                      <span className="ranking-imagem">
                        <ImagemProduto foto={fotoDe(linha.produtoId)} sprite={linha.sprite} tamanho={32} />
                      </span>
                      <span className="ranking-nome">{linha.nome}</span>
                      <span className="ranking-qtd">{linha.qtd} un.</span>
                      {/* a barrinha mostra o tamanho em relação ao 1º lugar */}
                      <span className="ranking-barra" aria-hidden="true">
                        <span style={{ width: `${(linha.qtd / maiorQtd) * 100}%` }} />
                      </span>
                      <span className="ranking-valor">{dinheiro(linha.total)}</span>
                    </li>
                  ))}
                </ol>

                {ranking.length > NO_TOPO && (
                  <button
                    type="button"
                    className="botao-linha botao-ver-mais"
                    aria-expanded={vendoTodos}
                    onClick={() => setVendoTodos(!vendoTodos)}
                  >
                    {vendoTodos ? `Mostrar só os ${NO_TOPO} primeiros` : `Ver todos os ${ranking.length} produtos`}
                    <span className={vendoTodos ? 'seta virada' : 'seta'}>
                      <IconeAbrir />
                    </span>
                  </button>
                )}

                {semItens > 0 && (
                  <p className="admin-nota">
                    {semItens} {plural(semItens, 'conta antiga ficou', 'contas antigas ficaram')} fora desta lista
                    (foram fechadas antes da tela Admin existir).
                  </p>
                )}
              </>
            )}
          </section>

          {/* cada conta, item por item */}
          <section className="admin-secao" aria-labelledby="titulo-contas">
            <div className="cardapio-cabeca">
              <h3 id="titulo-contas">Contas fechadas</h3>
              <span>Toque para ver os itens</span>
            </div>

            <ul className="vendas">
              {maisNovasPrimeiro.map((conta) => {
                const onde = ondeFoi(conta)
                const qtdItens = (conta.itens ?? []).reduce((soma, item) => soma + item.qtd, 0)
                return (
                  <li key={conta.id}>
                    {/* <details> é do próprio HTML: abre e fecha sozinho ao tocar */}
                    <details className="venda">
                      <summary className="venda-resumo">
                        <span className="venda-dados">
                          <span className="venda-lugar">{onde.lugar}</span>
                          <span className="venda-detalhe">
                            {onde.area} · {horaDe(conta.fechadoEm)}
                            {qtdItens > 0 && ` · ${qtdItens} ${plural(qtdItens, 'item', 'itens')}`}
                          </span>
                        </span>
                        <span className="venda-total">{dinheiro(conta.total)}</span>
                        <span className="seta" aria-hidden="true">
                          <IconeAbrir />
                        </span>
                      </summary>

                      <div className="venda-corpo">
                        {conta.itens ? (
                          <ul className="venda-itens">
                            {conta.itens.map((item, i) => (
                              <li key={i} className="venda-item">
                                <span className="venda-item-qtd">{item.qtd}×</span>
                                <span>{item.nome}</span>
                                <span className="venda-item-preco">{dinheiro(item.preco * item.qtd)}</span>
                              </li>
                            ))}
                            {conta.taxa > 0 && (
                              <li className="venda-item servico">
                                <span />
                                <span>Serviço (10%)</span>
                                <span className="venda-item-preco">{dinheiro(conta.taxa)}</span>
                              </li>
                            )}
                          </ul>
                        ) : (
                          <p className="admin-nota">
                            Itens não registrados: esta conta foi fechada antes da tela Admin existir.
                          </p>
                        )}
                        <button type="button" className="botao-apagar" onClick={() => onApagar([conta.id])}>
                          <IconeLixeira />
                          Apagar esta venda
                        </button>
                      </div>
                    </details>
                  </li>
                )
              })}
            </ul>
          </section>

          {/* apagar as vendas do dia: pergunta antes e mostra "Desfazer" depois */}
          <section className="admin-limpeza" aria-labelledby="titulo-limpeza">
            <p id="titulo-limpeza" className="marcador">
              Apagar vendas
            </p>
            {confirmando ? (
              <>
                <p className="confirmar-texto">
                  Apagar {asVendas} {deQualDia} ({dinheiro(resumo.total)})?
                </p>
                <p className="texto-suave">
                  {plural(contas.length, 'Ela sai', 'Elas saem')} desta tela
                  {diasAtras === 0 ? ' e do “Fechado hoje”' : ''}. Se apagar sem querer, toque em Desfazer logo
                  em seguida.
                </p>
                <div className="confirmar-botoes">
                  <button type="button" className="botao-secundario" autoFocus onClick={() => setConfirmando(false)}>
                    Cancelar
                  </button>
                  <button type="button" className="botao-perigo" onClick={apagarDia}>
                    Sim, apagar
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="texto-suave">Para limpar testes ou vendas lançadas errado.</p>
                <button type="button" className="botao-apagar largo" onClick={() => setConfirmando(true)}>
                  <IconeLixeira />
                  Apagar {asVendas} {deQualDia}
                </button>
              </>
            )}
          </section>
        </>
      )}

      <ConfigSenha
        senha={senha}
        onSalvar={(nova) => {
          salvarSenha(nova)
          setSenha(nova)
        }}
      />
      <ConfigBanco banco={banco} senha={senha} dadosDesteCelular={dadosDesteCelular} />
      <ConfigMaquininha senha={senha} />

      <p className="dica">
        {banco.ligado ? 'As vendas ficam salvas no banco de dados.' : 'As vendas ficam salvas só neste celular.'}
      </p>
    </main>
  )
}
