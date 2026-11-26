<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
import { keycloak } from '@/keycloak'
import { erroStore } from '@/stores/erro'

const erro = erroStore()

// Nome do usuário logado, lido do token devolvido pelo Keycloak
const usuario = keycloak.tokenParsed?.name ?? keycloak.tokenParsed?.preferred_username

function sair() {
  keycloak.logout()
}
</script>

<template>
  <header class="cabecalho">
    <nav class="menu">
      <RouterLink to="/">Home</RouterLink>
      <RouterLink to="/aluno">Alunos</RouterLink>
      <RouterLink to="/curso">Cursos</RouterLink>
      <RouterLink to="/disciplina">Disciplinas</RouterLink>
      <RouterLink to="/matricula">Matrícula</RouterLink>
    </nav>
    <div class="usuario">
      <span>Usuário: {{ usuario }}</span>
      <button class="botao botao-secundario" @click="sair">Sair</button>
    </div>
  </header>

  <p v-if="erro.mensagem.length > 0" class="erro">{{ erro.mensagem }}</p>

  <main class="conteudo">
    <RouterView />
  </main>
</template>
