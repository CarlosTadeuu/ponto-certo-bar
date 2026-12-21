import { useState } from 'react'
import Folha from './Folha.jsx'
import ImagemProduto from './ImagemProduto.jsx'
import PixelSprite from './PixelSprite.jsx'
import CampoDinheiro from './CampoDinheiro.jsx'
import { IconeImagem } from './Icones.jsx'
import { NOMES_SPRITES, SPRITES } from '../data/sprites.js'
import { desenhoDoProduto } from '../data/almoco.js'
import { reduzirFoto } from '../utils/foto.js'
import { novoId } from '../utils/id.js'

// Formulário para criar ou editar um produto do cardápio
export default function EditorProduto({
  produto,
  categoriaInicial,
  nomeInicial, // vem preenchido quando o produto é criado a partir da busca
  categorias,
  numero,
  onCriarCategoria,
  onSalvar,
  onExcluir,
  onFechar,
}) {
  const novo = !produto
  const [nome, setNome] = useState(produto?.nome ?? nomeInicial ?? '')
  const [descricao, setDescricao] = useState(produto?.descricao ?? '')
  const [precoCentavos, setPrecoCentavos] = useState(produto ? Math.round(produto.preco * 100) : 0)
  const [categoria, setCategoria] = useState(produto?.categoria ?? categoriaInicial ?? categorias[0])
  const [sprite, setSprite] = useState(produto?.sprite ?? 'prato')
  const [foto, setFoto] = useState(produto?.foto ?? null)
  const [erro, setErro] = useState('')
  const [confirmarExclusao, setConfirmarExclusao] = useState(false)
  // criar uma categoria sem sair do formulário
  const [criandoCategoria, setCriandoCategoria] = useState(false)
  const [novaCategoria, setNovaCategoria] = useState('')
  const [erroCategoria, setErroCategoria] = useState('')

  function criarCategoria() {
    const problema = onCriarCategoria(novaCategoria)
    if (problema) return setErroCategoria(problema)
    setCategoria(novaCategoria.trim())
    setNovaCategoria('')
    setErroCategoria('')
    setCriandoCategoria(false)
  }

  function salvar(evento) {
    evento.preventDefault()
    if (!nome.trim()) return setErro('Dê um nome para o produto.')
    if (precoCentavos <= 0) return setErro('Digite o preço do produto.')
    onSalvar({
      id: produto?.id ?? novoId('produto'),
      nome: nome.trim(),
      descricao: descricao.trim(),
      preco: precoCentavos / 100,
      categoria,
      sprite,
      foto,
    })
  }

  async function escolherFoto(evento) {
    const arquivo = evento.target.files?.[0]
    evento.target.value = ''
    if (!arquivo) return
    try {
      setFoto(await reduzirFoto(arquivo))
      setErro('')
    } catch {
      setErro('Não consegui abrir essa imagem. Tente outra.')
    }
  }

  const rodape = confirmarExclusao ? (
    <div className="rodape-botoes">
      <button type="button" className="botao-secundario" onClick={() => setConfirmarExclusao(false)}>
        Cancelar
      </button>
      <button type="button" className="botao-perigo" onClick={() => onExcluir(produto.id)}>
        Excluir de vez
      </button>
    </div>
  ) : (
    <div className="rodape-botoes">
      {!novo && (
        <button type="button" className="botao-secundario" onClick={() => setConfirmarExclusao(true)}>
          Excluir
        </button>
      )}
      <button type="submit" form="form-produto" className="botao-principal">
        Salvar produto
      </button>
    </div>
  )

  return (
    <Folha
      marcador={novo ? '04 / Novo produto' : `04 / Produto ${numero}`}
      titulo={novo ? 'Novo produto' : 'Editar produto'}
      aoFechar={onFechar}
      rodape={rodape}
    >
      {confirmarExclusao && (
        <p className="aviso-exclusao">
          Excluir “{produto.nome}” do cardápio? Mesas que já pediram esse item não mudam.
        </p>
      )}

      <form id="form-produto" className="form-produto" onSubmit={salvar} noValidate>
        <div className="editor-foto">
          <span className="cartao-foto grande">
            {foto ? (
              <ImagemProduto foto={foto} tamanho={104} nome={nome} />
            ) : sprite ? (
              <ImagemProduto sprite={sprite} tamanho={64} />
            ) : (
              <>
                <IconeImagem />
                <span>Adicionar foto</span>
              </>
            )}
          </span>
          <div className="editor-acoes-foto">
            <label className="botao-linha">
              <IconeImagem tamanho={18} />
              {foto ? 'Trocar foto' : 'Enviar foto'}
              <input className="escondido" type="file" accept="image/*" onChange={escolherFoto} />
            </label>
            {foto && (
              <button type="button" className="botao-linha" onClick={() => setFoto(null)}>
                Usar só o desenho
              </button>
            )}
            <p className="dica-campo">
              O desenho aparece nas mesas do mapa. A foto, se tiver, aparece no cardápio. O desenho “Prato do dia” muda
              sozinho conforme o dia da semana.
            </p>
          </div>
        </div>

        <fieldset className="campo">
          <legend>Desenho nas mesas</legend>
          <div className="grade-desenhos">
            {Object.keys(NOMES_SPRITES).map((chave) => (
              <button
                key={chave}
                type="button"
                className="desenho-opcao"
                aria-pressed={sprite === chave}
                onClick={() => setSprite(chave)}
              >
                <PixelSprite desenho={SPRITES[desenhoDoProduto(chave)]} escala={2} />
                <span>{NOMES_SPRITES[chave]}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <label className="campo">
          <span>Nome</span>
          <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome do produto" autoComplete="off" />
        </label>

        <label className="campo">
          <span>Descrição</span>
          <input
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Adicione uma breve descrição."
            autoComplete="off"
          />
        </label>

        <div className="campo">
          <span>Preço</span>
          <CampoDinheiro className="campo-com-prefixo" centavos={precoCentavos} onMudar={setPrecoCentavos} rotulo="Preço" />
        </div>

        <fieldset className="campo">
          <legend>Categoria</legend>
          <div className="chips quebra">
            {categorias.map((c) => (
              <button key={c} type="button" className="chip" aria-pressed={categoria === c} onClick={() => setCategoria(c)}>
                {c}
              </button>
            ))}
            {!criandoCategoria && (
              <button type="button" className="chip chip-acao" onClick={() => setCriandoCategoria(true)}>
                + Nova
              </button>
            )}
          </div>
          {criandoCategoria && (
            <div className="linha-campo">
              <input
                autoFocus
                value={novaCategoria}
                maxLength={20}
                placeholder="Nome da categoria"
                aria-label="Nome da nova categoria"
                enterKeyHint="done"
                onChange={(evento) => setNovaCategoria(evento.target.value)}
                onKeyDown={(evento) => {
                  // Enter cria a categoria (e não salva o produto ainda)
                  if (evento.key === 'Enter') {
                    evento.preventDefault()
                    criarCategoria()
                  }
                }}
              />
              <button type="button" className="botao-principal" onClick={criarCategoria}>
                Criar
              </button>
            </div>
          )}
          {erroCategoria && (
            <p className="erro" role="alert">
              {erroCategoria}
            </p>
          )}
        </fieldset>

        {erro && (
          <p className="erro" role="alert">
            {erro}
          </p>
        )}
      </form>
    </Folha>
  )
}
