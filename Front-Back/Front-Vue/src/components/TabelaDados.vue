<script setup lang="ts">
import type { Coluna, Linha } from '@/types'

// Componente reutilizável: recebe as colunas e as linhas por props.
// Se quem usa o componente preencher o slot "acoes", uma coluna extra de botões é criada.
defineProps<{
  colunas: Coluna[]
  linhas: Linha[]
}>()
</script>

<template>
  <table class="tabela">
    <thead>
      <tr>
        <th v-for="coluna in colunas" :key="coluna.campo">{{ coluna.titulo }}</th>
        <th v-if="$slots.acoes">Ações</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="linha in linhas" :key="String(linha.id)">
        <td v-for="coluna in colunas" :key="coluna.campo">{{ linha[coluna.campo] }}</td>
        <td v-if="$slots.acoes" class="acoes">
          <slot name="acoes" :linha="linha" />
        </td>
      </tr>
      <tr v-if="linhas.length === 0">
        <td :colspan="colunas.length + 1">Nenhum registro.</td>
      </tr>
    </tbody>
  </table>
</template>
