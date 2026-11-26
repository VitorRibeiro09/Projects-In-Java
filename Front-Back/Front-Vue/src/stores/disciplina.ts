import { ref } from 'vue'
import { defineStore } from 'pinia'
import axios from 'axios'
import type { Disciplina } from '@/types'
import { erroStore } from '@/stores/erro'

export const disciplinaStore = defineStore('disciplina', () => {
  const erro = erroStore()

  const disciplinas = ref<Disciplina[]>([])

  async function buscar() {
    try {
      disciplinas.value = (await axios.get<Disciplina[]>('disciplina')).data
      erro.limpar()
    } catch (error) {
      erro.definir(error)
    }
  }

  async function salvar(disciplina: Disciplina) {
    try {
      if (disciplina.id) {
        await axios.put(`disciplina/${disciplina.id}`, disciplina)
      } else {
        await axios.post('disciplina', disciplina)
      }
      await buscar()
      return true
    } catch (error) {
      erro.definir(error)
      return false
    }
  }

  async function excluir(id: number) {
    try {
      await axios.delete(`disciplina/${id}`)
      await buscar()
    } catch (error) {
      erro.definir(error)
    }
  }

  return { disciplinas, buscar, salvar, excluir }
})
