<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { alunoStore } from '@/stores/aluno'
import { disciplinaStore } from '@/stores/disciplina'
import { matriculaStore } from '@/stores/matricula'
import { erroStore } from '@/stores/erro'
import TabelaDados from '@/components/TabelaDados.vue'
import type { Coluna, Linha } from '@/types'

const alunos = alunoStore()
const disciplinas = disciplinaStore()
const matriculas = matriculaStore()
const erro = erroStore()

const colunas: Coluna[] = [
  { campo: 'aluno', titulo: 'Aluno' },
  { campo: 'disciplina', titulo: 'Disciplina' },
  { campo: 'curso', titulo: 'Curso' },
]

const alunoId = ref<number | null>(null)
const disciplinaId = ref<number | null>(null)

async function matricular() {
  if (alunoId.value === null || disciplinaId.value === null) {
    return
  }
  const jaMatriculado = matriculas
    .doAluno(alunoId.value)
    .some((m) => m.disciplina.id === disciplinaId.value)
  if (jaMatriculado) {
    erro.definir(new Error('O aluno já está matriculado nesta disciplina.'))
    return
  }
  if (await matriculas.matricular(alunoId.value, disciplinaId.value)) {
    alunoId.value = null
    disciplinaId.value = null
  }
}

async function cancelar(linha: Linha) {
  await matriculas.cancelar(Number(linha.alunoId), Number(linha.disciplinaId))
}

// Linhas da tabela de matrículas já existentes
const linhas = computed(() =>
  matriculas.matriculas.map((m) => ({
    id: `${m.disciplina.id}-${m.aluno.id}`,
    alunoId: m.aluno.id,
    disciplinaId: m.disciplina.id,
    aluno: m.aluno.nome,
    disciplina: m.disciplina.nome,
    curso: m.disciplina.curso?.nome,
  })),
)

onMounted(() => {
  alunos.buscar()
  disciplinas.buscar()
})
</script>

<template>
  <div>
    <h1>Matrícula em disciplinas</h1>

    <form class="formulario" @submit.prevent="matricular">
      <p class="campo">
        <label for="alunoMatricula">Aluno: </label>
        <select id="alunoMatricula" v-model="alunoId" required>
          <option :value="null" disabled>Selecione...</option>
          <option v-for="a in alunos.alunos" :key="a.id" :value="a.id">{{ a.nome }}</option>
        </select>
      </p>
      <p class="campo">
        <label for="disciplinaMatricula">Disciplina: </label>
        <select id="disciplinaMatricula" v-model="disciplinaId" required>
          <option :value="null" disabled>Selecione...</option>
          <option v-for="d in disciplinas.disciplinas" :key="d.id" :value="d.id">
            {{ d.nome }}
          </option>
        </select>
      </p>
      <button type="submit" class="botao">Matricular</button>
    </form>

    <h2>Matrículas realizadas</h2>
    <TabelaDados :colunas="colunas" :linhas="linhas">
      <template #acoes="{ linha }">
        <button class="botao botao-perigo" @click="cancelar(linha)">Cancelar matrícula</button>
      </template>
    </TabelaDados>
  </div>
</template>
