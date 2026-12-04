// ─────────────────────────────────────────────────────────────
// CONVERSA COM O SERVIDOR (as funções da pasta /api, na Vercel)
// Toda chamada leva a senha do app, que fica salva neste celular.
// ─────────────────────────────────────────────────────────────
import { lerSalvo } from '../hooks/useSalvo.js'

export const CHAVE_SENHA = 'pontocerto:senha'

// A mesma SENHA_DO_APP que está na Vercel.
// (versões antigas guardavam a senha junto com a maquininha)
export function senhaSalva() {
  return lerSalvo(CHAVE_SENHA) ?? lerSalvo('pontocerto:maquininha')?.senha ?? ''
}

export function salvarSenha(senha) {
  try {
    localStorage.setItem(CHAVE_SENHA, JSON.stringify(senha.trim()))
  } catch {
    // sem localStorage: a senha não fica salva
  }
}

// Erro que lembra o código da resposta: 0 = sem internet, 401 = senha errada,
// 409 = conflito (outro celular salvou antes). Em "dados" vem a resposta do servidor.
export class ErroDoServidor extends Error {
  constructor(mensagem, status, dados = {}) {
    super(mensagem)
    this.status = status
    this.dados = dados
  }
}

// Chama uma função da pasta /api e devolve a resposta já em objeto
export async function chamarApi(caminho, { metodo = 'GET', corpo, senha } = {}) {
  let resposta
  try {
    resposta = await fetch(caminho, {
      method: metodo,
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json', 'X-Senha-Do-App': senha ?? senhaSalva() },
      body: corpo ? JSON.stringify(corpo) : undefined,
    })
  } catch {
    throw new ErroDoServidor('Sem internet ou servidor fora do ar.', 0)
  }
  const dados = await resposta.json().catch(() => ({}))
  if (!resposta.ok) throw new ErroDoServidor(dados.erro ?? `Erro ${resposta.status}`, resposta.status, dados)
  return dados
}
