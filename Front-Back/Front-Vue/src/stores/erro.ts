import { ref } from 'vue'
import { defineStore } from 'pinia'

// Guarda a mensagem de erro mostrada no cabeçalho (App.vue) em todas as páginas
export const erroStore = defineStore('erro', () => {
  const mensagem = ref<string>('')

  function definir(error: unknown) {
    mensagem.value = error instanceof Error ? error.message : String(error)
  }

  function limpar() {
    mensagem.value = ''
  }

  return { mensagem, definir, limpar }
})
