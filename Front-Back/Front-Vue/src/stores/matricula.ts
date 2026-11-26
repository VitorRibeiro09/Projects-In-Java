import { computed } from 'vue'
import { defineStore } from 'pinia'
import axios from 'axios'
import type { Matricula } from '@/types'
import { erroStore } from '@/stores/erro'
import { disciplinaStore } from '@/stores/disciplina'

export const matriculaStore = defineStore('matricula', () => {
  const erro = erroStore()
  const disciplinas = disciplinaStore()

  // O Spring devolve, em cada disciplina, a lista de alunos matriculados.
  // Daqui montamos a lista de matrículas (uma por par disciplina + aluno).
  const matriculas = computed<Matricula[]>(() =>
    disciplinas.disciplinas.flatMap((d) => (d.alunos ?? []).map((a) => ({ disciplina: d, aluno: a }))),
  )

  async function buscar() {
    await disciplinas.buscar()
  }

  // Matricula o aluno na disciplina: POST disciplina/{id}/aluno/{alunoId}
  async function matricular(alunoId: number, disciplinaId: number) {
    try {
      await axios.post(`disciplina/${disciplinaId}/aluno/${alunoId}`)
      await buscar()
      return true
    } catch (error) {
      erro.definir(error)
      return false
    }
  }

  // Cancela a matrícula: DELETE disciplina/{id}/aluno/{alunoId}
  async function cancelar(alunoId: number, disciplinaId: number) {
    try {
      await axios.delete(`disciplina/${disciplinaId}/aluno/${alunoId}`)
      await buscar()
    } catch (error) {
      erro.definir(error)
    }
  }

  // Matrículas de um aluno (-> disciplinas em que ele está matriculado)
  function doAluno(alunoId: number) {
    return matriculas.value.filter((m) => m.aluno.id === alunoId)
  }

  // Matrículas de uma disciplina (-> alunos matriculados nela)
  function daDisciplina(disciplinaId: number) {
    return matriculas.value.filter((m) => m.disciplina.id === disciplinaId)
  }

  // Matrículas em disciplinas de um curso (-> alunos cursando o curso)
  function doCurso(cursoId: number) {
    return matriculas.value.filter((m) => m.disciplina.curso?.id === cursoId)
  }

  return { matriculas, buscar, matricular, cancelar, doAluno, daDisciplina, doCurso }
})
