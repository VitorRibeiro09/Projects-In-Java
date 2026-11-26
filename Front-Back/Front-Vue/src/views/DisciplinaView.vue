<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { disciplinaStore } from '@/stores/disciplina'
import { cursoStore } from '@/stores/curso'
import { matriculaStore } from '@/stores/matricula'
import TabelaDados from '@/components/TabelaDados.vue'
import type { Disciplina, Coluna, Linha } from '@/types'

const store = disciplinaStore()
const cursos = cursoStore()
const matriculas = matriculaStore()

const colunas: Coluna[] = [
  { campo: 'id', titulo: 'Id' },
  { campo: 'codigo', titulo: 'Código' },
  { campo: 'nome', titulo: 'Nome' },
  { campo: 'cargaHoraria', titulo: 'Carga horária' },
  { campo: 'curso', titulo: 'Curso' },
]

const colunasAlunos: Coluna[] = [
  { campo: 'ra', titulo: 'RA' },
  { campo: 'nome', titulo: 'Aluno' },
]

// Disciplina do formulário (nova ou em edição). O curso é escolhido pelo id.
const disciplina = ref<Disciplina>({ codigo: '', nome: '', cargaHoraria: null })
const cursoId = ref<number | null>(null)

// Disciplina cujos alunos estão sendo exibidos
const selecionada = ref<Disciplina | null>(null)

async function salvar() {
  const dados: Disciplina = {
    id: disciplina.value.id,
    codigo: disciplina.value.codigo,
    nome: disciplina.value.nome,
    cargaHoraria: disciplina.value.cargaHoraria || null,
    curso: cursos.cursos.find((c) => c.id === cursoId.value),
  }
  if (await store.salvar(dados)) {
    limpar()
  }
}

function limpar() {
  disciplina.value = { codigo: '', nome: '', cargaHoraria: null }
  cursoId.value = null
}

function editar(linha: Linha) {
  const encontrada = store.disciplinas.find((d) => d.id === linha.id)
  if (encontrada) {
    disciplina.value = { ...encontrada }
    cursoId.value = encontrada.curso?.id ?? null
  }
}

async function excluir(linha: Linha) {
  await store.excluir(Number(linha.id))
  if (selecionada.value?.id === linha.id) {
    selecionada.value = null
  }
}

function verAlunos(linha: Linha) {
  selecionada.value = store.disciplinas.find((d) => d.id === linha.id) ?? null
}

// Linhas da tabela: o nome do curso fica "achatado" em uma coluna simples
const linhas = computed(() =>
  store.disciplinas.map((d) => ({
    id: d.id,
    codigo: d.codigo,
    nome: d.nome,
    cargaHoraria: d.cargaHoraria,
    curso: d.curso?.nome,
  })),
)

// Alunos matriculados na disciplina selecionada
const alunosDaDisciplina = computed(() => {
  const id = selecionada.value?.id
  if (id === undefined) {
    return []
  }
  return matriculas.daDisciplina(id).map((m) => ({
    id: m.aluno.id,
    ra: m.aluno.ra,
    nome: m.aluno.nome,
  }))
})

onMounted(() => {
  store.buscar()
  cursos.buscar()
})
</script>

<template>
  <div>
    <h1>Disciplinas</h1>

    <form class="formulario" @submit.prevent="salvar">
      <p class="campo">
        <label for="codigoDisciplina">Código: </label>
        <input id="codigoDisciplina" type="text" v-model="disciplina.codigo" required />
      </p>
      <p class="campo">
        <label for="nomeDisciplina">Nome: </label>
        <input id="nomeDisciplina" type="text" v-model="disciplina.nome" required />
      </p>
      <p class="campo">
        <label for="cargaDisciplina">Carga horária: </label>
        <input id="cargaDisciplina" type="number" min="1" v-model.number="disciplina.cargaHoraria" />
      </p>
      <p class="campo">
        <label for="cursoDisciplina">Curso: </label>
        <select id="cursoDisciplina" v-model="cursoId" required>
          <option :value="null" disabled>Selecione...</option>
          <option v-for="c in cursos.cursos" :key="c.id" :value="c.id">{{ c.nome }}</option>
        </select>
      </p>
      <button type="submit" class="botao">{{ disciplina.id ? 'Alterar' : 'Salvar' }}</button>
      <button v-if="disciplina.id" type="button" class="botao botao-secundario" @click="limpar">
        Cancelar
      </button>
    </form>

    <TabelaDados :colunas="colunas" :linhas="linhas">
      <template #acoes="{ linha }">
        <button class="botao" @click="editar(linha)">Editar</button>
        <button class="botao botao-perigo" @click="excluir(linha)">Excluir</button>
        <button class="botao botao-secundario" @click="verAlunos(linha)">Alunos</button>
      </template>
    </TabelaDados>

    <section v-if="selecionada" class="painel">
      <h2>Alunos matriculados em {{ selecionada.nome }}</h2>
      <TabelaDados :colunas="colunasAlunos" :linhas="alunosDaDisciplina" />
      <button class="botao botao-secundario" @click="selecionada = null">Fechar</button>
    </section>
  </div>
</template>
