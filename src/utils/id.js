// Cria um identificador único, por exemplo "linha-lq2k3x-8f1a"
export function novoId(prefixo) {
  return `${prefixo}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}
