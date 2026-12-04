// Quanto tempo passou desde "inicio" → "agora", "12 min", "1h05"
export function tempoDesde(inicio, agora = Date.now()) {
  const minutos = Math.max(0, Math.floor((agora - inicio) / 60000))
  if (minutos < 1) return 'agora'
  if (minutos < 60) return `${minutos} min`
  const horas = Math.floor(minutos / 60)
  return `${horas}h${String(minutos % 60).padStart(2, '0')}`
}

// "há 12 min" ou "agora mesmo"
export function haQuantoTempo(inicio, agora = Date.now()) {
  return agora - inicio < 60000 ? 'agora mesmo' : `há ${tempoDesde(inicio, agora)}`
}

// 21:45 — a hora de um momento qualquer (ex.: quando a conta fechou)
export function horaDe(data) {
  return new Date(data).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

// A hora de agora, para o topo da tela
export function horaAgora(agora = Date.now()) {
  return horaDe(agora)
}

export function mesmoDia(a, b) {
  const x = new Date(a)
  const y = new Date(b)
  return x.getFullYear() === y.getFullYear() && x.getMonth() === y.getMonth() && x.getDate() === y.getDate()
}

// Meia-noite do dia de "data" (serve para comparar e andar de dia em dia)
export function inicioDoDia(data = Date.now()) {
  const d = new Date(data)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

// Anda "dias" para frente (ou para trás, com número negativo)
export function somarDias(data, dias) {
  const d = new Date(data)
  d.setDate(d.getDate() + dias)
  return d.getTime()
}

// "sex., 04/12"
export function dataCurta(data) {
  return new Date(data).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' })
}

// "Hoje", "Ontem" ou a data ("qua., 02/12")
export function nomeDoDia(dia, agora = Date.now()) {
  if (mesmoDia(dia, agora)) return 'Hoje'
  if (mesmoDia(dia, somarDias(agora, -1))) return 'Ontem'
  return dataCurta(dia)
}

// "2026-12-04": o dia no horário daqui (usado como nome da gaveta de vendas no banco)
export function chaveDoDia(data) {
  const d = new Date(data)
  const mes = String(d.getMonth() + 1).padStart(2, '0')
  const dia = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mes}-${dia}`
}
