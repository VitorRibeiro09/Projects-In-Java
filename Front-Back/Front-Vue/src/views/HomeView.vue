<script setup lang="ts">
import { keycloak } from '@/keycloak'

const usuario = keycloak.tokenParsed?.name ?? keycloak.tokenParsed?.preferred_username
</script>

<template>
  <div>
    <h1>Sistema Acadêmico</h1>
    <p>Bem-vindo, {{ usuario }}!</p>
    <p>Use o menu para gerenciar alunos, cursos, disciplinas e matrículas.</p>
  </div>
</template>
