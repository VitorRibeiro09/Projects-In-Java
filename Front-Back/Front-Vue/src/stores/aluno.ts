import { ref } from 'vue'
import { defineStore } from 'pinia'
import axios from 'axios'
import type { Aluno } from '@/types'
import { erroStore } from '@/stores/erro'

export const alunoStore = defineStore('aluno', () => {
  const erro = erroStore()

  const alunos = ref<Aluno[]>([])

  async function buscar() {
    try {
      alunos.value = (await axios.get<Aluno[]>('aluno')).data
      erro.limpar()
    } catch (error) {
      erro.definir(error)
    }
  }

  // Com id -> altera (PUT). Sem id -> cria (POST)
  async function salvar(aluno: Aluno) {
    try {
      if (aluno.id) {
        await axios.put(`aluno/${aluno.id}`, aluno)
      } else {
        await axios.post('aluno', aluno)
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
      await axios.delete(`aluno/${id}`)
      await buscar()
    } catch (error) {
      erro.definir(error)
    }
  }

  return { alunos, buscar, salvar, excluir }
})
