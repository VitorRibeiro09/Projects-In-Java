import { ref } from 'vue'
import { defineStore } from 'pinia'
import axios from 'axios'
import type { Curso } from '@/types'
import { erroStore } from '@/stores/erro'

export const cursoStore = defineStore('curso', () => {
  const erro = erroStore()

  const cursos = ref<Curso[]>([])

  async function buscar() {
    try {
      cursos.value = (await axios.get<Curso[]>('curso')).data
      erro.limpar()
    } catch (error) {
      erro.definir(error)
    }
  }

  async function salvar(curso: Curso) {
    try {
      if (curso.id) {
        await axios.put(`curso/${curso.id}`, curso)
      } else {
        await axios.post('curso', curso)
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
      await axios.delete(`curso/${id}`)
      await buscar()
    } catch (error) {
      erro.definir(error)
    }
  }

  return { cursos, buscar, salvar, excluir }
})
