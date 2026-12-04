// ─────────────────────────────────────────────────────────────
// SENHA DO APP (roda na Vercel)
// Toda função da pasta /api confere a senha antes de fazer qualquer coisa.
// A senha certa fica na Vercel: Settings → Environment Variables → SENHA_DO_APP
// ─────────────────────────────────────────────────────────────

export function conferirSenhaDoApp(req, res) {
  const senhaCerta = process.env.SENHA_DO_APP?.trim()
  if (!senhaCerta) {
    res.status(500).json({ erro: 'Falta configurar a SENHA_DO_APP na Vercel.' })
    return false
  }
  if (req.headers['x-senha-do-app'] !== senhaCerta) {
    res.status(401).json({ erro: 'Senha do app errada.' })
    return false
  }
  return true
}
