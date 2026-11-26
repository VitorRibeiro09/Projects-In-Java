<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { alunoStore } from '@/stores/aluno'
import { matriculaStore } from '@/stores/matricula'
import TabelaDados from '@/components/TabelaDados.vue'
import type { Aluno, Coluna, Linha } from '@/types'

const store = alunoStore()
const matriculas = matriculaStore()

const colunas: Coluna[] = [
  { campo: 'id', titulo: 'Id' },
  { campo: 'ra', titulo: 'RA' },
  { campo: 'nome', titulo: 'Nome' },
  { campo: 'dataNascimento', titulo: 'Data de nascimento' },
]

const colunasDisciplinas: Coluna[] = [
  { campo: 'codigo', titulo: 'Código' },
  { campo: 'nome', titulo: 'Disciplina' },
  { campo: 'curso', titulo: 'Curso' },
]

// Aluno do formulário (novo ou em edição)
const aluno = ref<Aluno>({ ra: null, nome: '', dataNascimento: '' })

// Aluno cujas disciplinas estão sendo exibidas
const selecionado = ref<Aluno | null>(null)

async function salvar() {
  // Data vazia é enviada como null (campo opcional no banco)
  const dados: Aluno = { ...aluno.value, dataNascimento: aluno.value.dataNascimento || null }
  if (await store.salvar(dados)) {
    limpar()
  }
}

function limpar() {
  aluno.value = { ra: null, nome: '', dataNascimento: '' }
}

function editar(linha: Linha) {
  const encontrado = store.alunos.find((a) => a.id === linha.id)
  if (encontrado) {
    aluno.value = { ...encontrado }
  }
}

async function excluir(linha: Linha) {
  await store.excluir(Number(linha.id))
  if (selecionado.value?.id === linha.id) {
    selecionado.value = null
  }
}

function verDisciplinas(linha: Linha) {
  selecionado.value = store.alunos.find((a) => a.id === linha.id) ?? null
}

// Disciplinas em que o aluno selecionado está matriculado
const disciplinasDoAluno = computed(() => {
  const id = selecionado.value?.id
  if (id === undefined) {
    return []
  }
  return matriculas.doAluno(id).map((m) => ({
    id: m.disciplina.id,
    codigo: m.disciplina.codigo,
    nome: m.disciplina.nome,
    curso: m.disciplina.curso?.nome,
  }))
})

onMounted(() => {
  store.buscar()
  matriculas.buscar()
})
</script>

<template>
  <div>
    <h1>Alunos</h1>

    <form class="formulario" @submit.prevent="salvar">
      <p class="campo">
        <label for="raAluno">RA: </label>
        <input id="raAluno" type="number" min="1" v-model.number="aluno.ra" required />
      </p>
      <p class="campo">
        <label for="nomeAluno">Nome: </label>
        <input id="nomeAluno" type="text" v-model="aluno.nome" required />
      </p>
      <p class="campo">
        <label for="nascimentoAluno">Nascimento: </label>
        <input id="nascimentoAluno" type="date" v-model="aluno.dataNascimento" />
      </p>
      <button type="submit" class="botao">{{ aluno.id ? 'Alterar' : 'Salvar' }}</button>
      <button v-if="aluno.id" type="button" class="botao botao-secundario" @click="limpar">
        Cancelar
      </button>
    </form>

    <TabelaDados :colunas="colunas" :linhas="store.alunos">
      <template #acoes="{ linha }">
        <button class="botao" @click="editar(linha)">Editar</button>
        <button class="botao botao-perigo" @click="excluir(linha)">Excluir</button>
        <button class="botao botao-secundario" @click="verDisciplinas(linha)">Disciplinas</button>
      </template>
    </TabelaDados>

    <section v-if="selecionado" class="painel">
      <h2>Disciplinas de {{ selecionado.nome }}</h2>
      <TabelaDados :colunas="colunasDisciplinas" :linhas="disciplinasDoAluno" />
      <button class="botao botao-secundario" @click="selecionado = null">Fechar</button>
    </section>
  </div>
</template>
