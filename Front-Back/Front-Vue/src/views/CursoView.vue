<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { cursoStore } from '@/stores/curso'
import { disciplinaStore } from '@/stores/disciplina'
import { matriculaStore } from '@/stores/matricula'
import TabelaDados from '@/components/TabelaDados.vue'
import type { Curso, Coluna, Linha } from '@/types'

const store = cursoStore()
const disciplinas = disciplinaStore()
const matriculas = matriculaStore()

const colunas: Coluna[] = [
  { campo: 'id', titulo: 'Id' },
  { campo: 'sigla', titulo: 'Sigla' },
  { campo: 'nome', titulo: 'Nome' },
]

const colunasDisciplinas: Coluna[] = [
  { campo: 'codigo', titulo: 'Código' },
  { campo: 'nome', titulo: 'Disciplina' },
]

const colunasAlunos: Coluna[] = [
  { campo: 'ra', titulo: 'RA' },
  { campo: 'aluno', titulo: 'Aluno' },
  { campo: 'disciplina', titulo: 'Disciplina' },
]

// Curso do formulário (novo ou em edição)
const curso = ref<Curso>({ sigla: '', nome: '' })

// Curso exibido no painel e o que o painel mostra: disciplinas ou alunos
const selecionado = ref<Curso | null>(null)
const modo = ref<'disciplinas' | 'alunos'>('disciplinas')

async function salvar() {
  if (await store.salvar(curso.value)) {
    limpar()
  }
}

function limpar() {
  curso.value = { sigla: '', nome: '' }
}

function editar(linha: Linha) {
  const encontrado = store.cursos.find((c) => c.id === linha.id)
  if (encontrado) {
    curso.value = { ...encontrado }
  }
}

async function excluir(linha: Linha) {
  await store.excluir(Number(linha.id))
  if (selecionado.value?.id === linha.id) {
    selecionado.value = null
  }
}

function mostrar(linha: Linha, novoModo: 'disciplinas' | 'alunos') {
  selecionado.value = store.cursos.find((c) => c.id === linha.id) ?? null
  modo.value = novoModo
}

// Disciplinas do curso selecionado
const disciplinasDoCurso = computed(() => {
  const id = selecionado.value?.id
  return disciplinas.disciplinas
    .filter((d) => d.curso?.id === id)
    .map((d) => ({ id: d.id, codigo: d.codigo, nome: d.nome }))
})

// Alunos que cursam disciplinas do curso selecionado
const alunosDoCurso = computed(() => {
  const id = selecionado.value?.id
  if (id === undefined) {
    return []
  }
  return matriculas.doCurso(id).map((m) => ({
    id: `${m.disciplina.id}-${m.aluno.id}`,
    ra: m.aluno.ra,
    aluno: m.aluno.nome,
    disciplina: m.disciplina.nome,
  }))
})

onMounted(() => {
  store.buscar()
  disciplinas.buscar()
})
</script>

<template>
  <div>
    <h1>Cursos</h1>

    <form class="formulario" @submit.prevent="salvar">
      <p class="campo">
        <label for="siglaCurso">Sigla: </label>
        <input id="siglaCurso" type="text" v-model="curso.sigla" required />
      </p>
      <p class="campo">
        <label for="nomeCurso">Nome: </label>
        <input id="nomeCurso" type="text" v-model="curso.nome" required />
      </p>
      <button type="submit" class="botao">{{ curso.id ? 'Alterar' : 'Salvar' }}</button>
      <button v-if="curso.id" type="button" class="botao botao-secundario" @click="limpar">
        Cancelar
      </button>
    </form>

    <TabelaDados :colunas="colunas" :linhas="store.cursos">
      <template #acoes="{ linha }">
        <button class="botao" @click="editar(linha)">Editar</button>
        <button class="botao botao-perigo" @click="excluir(linha)">Excluir</button>
        <button class="botao botao-secundario" @click="mostrar(linha, 'disciplinas')">
          Disciplinas
        </button>
        <button class="botao botao-secundario" @click="mostrar(linha, 'alunos')">Alunos</button>
      </template>
    </TabelaDados>

    <section v-if="selecionado" class="painel">
      <template v-if="modo === 'disciplinas'">
        <h2>Disciplinas do curso {{ selecionado.nome }}</h2>
        <TabelaDados :colunas="colunasDisciplinas" :linhas="disciplinasDoCurso" />
      </template>
      <template v-else>
        <h2>Alunos cursando disciplinas de {{ selecionado.nome }}</h2>
        <TabelaDados :colunas="colunasAlunos" :linhas="alunosDoCurso" />
      </template>
      <button class="botao botao-secundario" @click="selecionado = null">Fechar</button>
    </section>
  </div>
</template>
