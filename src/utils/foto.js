// Diminui a foto escolhida para no máximo 256px,
// assim ela fica leve para guardar no celular.
export function reduzirFoto(arquivo, tamanhoMaximo = 256) {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader()
    leitor.onerror = reject
    leitor.onload = () => {
      const imagem = new Image()
      imagem.onerror = reject
      imagem.onload = () => {
        const escala = Math.min(1, tamanhoMaximo / Math.max(imagem.width, imagem.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(imagem.width * escala)
        canvas.height = Math.round(imagem.height * escala)
        canvas.getContext('2d').drawImage(imagem, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      imagem.src = leitor.result
    }
    leitor.readAsDataURL(arquivo)
  })
}
