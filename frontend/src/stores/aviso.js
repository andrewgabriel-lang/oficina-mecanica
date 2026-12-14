import { defineStore } from 'pinia'

export const useAvisoStore = defineStore('aviso', {
  state: () => ({ visivel: false, mensagem: '', cor: 'success' }),
  actions: {
    sucesso(mensagem) {
      this.mostrar(mensagem, 'success')
    },
    erro(mensagem) {
      this.mostrar(mensagem, 'error')
    },
    mostrar(mensagem, cor) {
      this.mensagem = mensagem
      this.cor = cor
      this.visivel = true
    }
  }
})
