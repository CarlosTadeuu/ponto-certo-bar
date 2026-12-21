import { useEffect, useRef } from 'react'
import { useSalvo } from './useSalvo.js'
import { NAO_PAGO, PAGO, chamarApi } from '../utils/maquininha.js'

// ─────────────────────────────────────────────────────────────
// COBRANÇAS NA MAQUININHA (o "caixa" do app)
//
// Antes, quem perguntava "o cliente já pagou?" era a janela "Fechar conta".
// Se você saísse dela para atender outra mesa, o React tirava a janela da tela
// e o timer parava junto: ninguém mais esperava o pagamento.
//
// Agora quem espera é este hook, que fica no App (o App nunca fecha).
// Ele guarda a cobrança de cada mesa, pergunta ao Mercado Pago a cada 2,5 s
// e, quando o cliente paga, fecha a mesa CERTA, esteja você onde estiver.
// A lista fica salva no celular: se o app recarregar, ele continua esperando.
// ─────────────────────────────────────────────────────────────

export const chaveDaMesa = (area, lugar) => `${area}:${lugar}`

const A_CADA = 2500 // milissegundos entre uma pergunta e outra

const MENSAGENS = {
  canceled: 'A cobrança foi cancelada na maquininha.',
  expired: 'A cobrança venceu: passaram 5 minutos sem pagamento.',
}
const NAO_PAGOU = 'O pagamento não foi feito na maquininha.'

// Ao abrir o app: uma cobrança que estava "enviando" quando o app fechou
// não dá para saber se chegou na maquininha, então vira um aviso.
function ajustarCobrancas(lista) {
  if (!Array.isArray(lista)) return []
  return lista
    .filter((c) => c && typeof c.chave === 'string' && Array.isArray(c.linhas))
    .map((c) =>
      c.fase === 'enviando'
        ? { ...c, fase: 'erro', mensagem: 'O app fechou enquanto mandava a cobrança. Olhe a maquininha antes de cobrar de novo.' }
        : c,
    )
}

// aoPagar(cobranca): o cliente pagou → o App fecha a mesa
// aoFalhar(cobranca, mensagem): não pagou (cancelou, recusou, venceu) → o App avisa
export function useCobrancas({ aoPagar, aoFalhar }) {
  // cada cobrança: { chave, area, lugar, nome, fase, id, forma, total, taxa, linhas, terminalId, criadaEm, mensagem }
  //   fase: 'enviando' → 'esperando' → (pagou: sai da lista) ou 'erro'
  const [cobrancas, setCobrancas] = useSalvo('pontocerto:cobrancas', [], ajustarCobrancas)

  // O timer roda "por fora" das telas. Para ele nunca usar dados velhos,
  // guardamos a versão mais nova de tudo num useRef.
  const atual = useRef({ cobrancas, aoPagar, aoFalhar })
  atual.current = { cobrancas, aoPagar, aoFalhar }
  const jaPagas = useRef(new Set()) // ids já fechados: a mesma cobrança nunca fecha duas vezes
  const envios = useRef(new Map()) // chave da mesa → número do envio que ainda vale

  const mudar = (chave, mudanca) =>
    setCobrancas((lista) => lista.map((c) => (c.chave === chave ? { ...c, ...mudanca } : c)))
  const tirar = (chave) => setCobrancas((lista) => lista.filter((c) => c.chave !== chave))

  function pagou(cobranca) {
    if (jaPagas.current.has(cobranca.id)) return
    jaPagas.current.add(cobranca.id)
    tirar(cobranca.chave)
    atual.current.aoPagar(cobranca)
  }

  function naoPagou(cobranca, status) {
    const mensagem = MENSAGENS[status] ?? NAO_PAGOU
    mudar(cobranca.chave, { fase: 'erro', mensagem })
    atual.current.aoFalhar(cobranca, mensagem)
  }

  // 1. Manda a cobrança para a maquininha.
  //    linhas = os itens da mesa NESTE momento (é isso que o cliente está pagando)
  async function cobrar({ area, lugar, nome, forma, total, taxa, linhas, terminalId }) {
    const chave = chaveDaMesa(area, lugar)
    const nova = { chave, area, lugar, nome, forma, total, taxa, linhas, terminalId, criadaEm: Date.now() }

    // a maquininha faz uma cobrança por vez
    const outra = atual.current.cobrancas.find(
      (c) => c.chave !== chave && c.terminalId === terminalId && (c.fase === 'enviando' || c.fase === 'esperando'),
    )
    if (outra) {
      const mensagem = `A maquininha ainda está esperando o pagamento d${outra.nome.startsWith('Mesa') ? 'a' : 'o'} ${outra.nome}. Cancele aquela cobrança ou espere o cliente pagar.`
      setCobrancas((lista) => [...lista.filter((c) => c.chave !== chave), { ...nova, fase: 'erro', mensagem }])
      return
    }

    const envio = Date.now() + Math.random()
    envios.current.set(chave, envio)
    setCobrancas((lista) => [...lista.filter((c) => c.chave !== chave), { ...nova, fase: 'enviando' }])
    try {
      const resposta = await chamarApi('/api/cobrar', {
        metodo: 'POST',
        corpo: { terminalId, valor: total, forma, referencia: `${area}-${lugar}-${Date.now()}` },
      })
      if (envios.current.get(chave) !== envio) {
        // cancelaram enquanto ela ia para a maquininha: desfaz lá também
        chamarApi(`/api/cobranca?id=${resposta.id}&acao=cancelar`, { metodo: 'POST' }).catch(() => {})
        return
      }
      envios.current.delete(chave)
      mudar(chave, { fase: 'esperando', id: resposta.id })
    } catch (erro) {
      if (envios.current.get(chave) !== envio) return
      envios.current.delete(chave)
      mudar(chave, { fase: 'erro', mensagem: erro.message })
    }
  }

  // 2. Desiste da cobrança (ela some da maquininha)
  async function cancelar(chave) {
    const cobranca = atual.current.cobrancas.find((c) => c.chave === chave)
    envios.current.delete(chave) // se ainda estava indo, o cobrar() desfaz quando a resposta chegar
    tirar(chave)
    if (cobranca?.fase !== 'esperando') return
    try {
      await chamarApi(`/api/cobranca?id=${cobranca.id}&acao=cancelar`, { metodo: 'POST' })
    } catch {
      // Não deu para cancelar: pode ser que o cliente acabou de pagar. Confere uma vez.
      try {
        const { status } = await chamarApi(`/api/cobranca?id=${cobranca.id}`)
        if (status === PAGO) pagou(cobranca)
      } catch {
        // sem internet agora: nada a fazer
      }
    }
  }

  // 3. Esquece um aviso de erro (ex.: "Recebi de outro jeito" ou trocou a forma de pagamento)
  function esquecer(chave) {
    const cobranca = atual.current.cobrancas.find((c) => c.chave === chave)
    if (cobranca?.fase === 'erro') tirar(chave)
  }

  // 4. O "caixa": enquanto tiver cobrança esperando, pergunta ao Mercado Pago se já pagaram.
  const temEsperando = cobrancas.some((c) => c.fase === 'esperando')
  useEffect(() => {
    if (!temEsperando) return
    let parou = false
    let perguntando = false

    async function conferir() {
      // tela do celular apagada: espera ela acender (o "visibilitychange" chama de novo)
      if (parou || perguntando || document.hidden) return
      perguntando = true
      try {
        for (const cobranca of atual.current.cobrancas.filter((c) => c.fase === 'esperando')) {
          try {
            const { status } = await chamarApi(`/api/cobranca?id=${cobranca.id}`)
            if (parou) return
            if (status === PAGO) pagou(cobranca)
            else if (NAO_PAGO.includes(status)) naoPagou(cobranca, status)
          } catch {
            // internet falhou um instante: tenta de novo na próxima volta
          }
        }
      } finally {
        perguntando = false
      }
    }

    conferir()
    const timer = setInterval(conferir, A_CADA)
    document.addEventListener('visibilitychange', conferir)
    return () => {
      parou = true
      clearInterval(timer)
      document.removeEventListener('visibilitychange', conferir)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- o resto vem sempre fresco pelo useRef
  }, [temEsperando])

  return { cobrancas, cobrar, cancelar, esquecer }
}
