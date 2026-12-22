<script setup>
import { onMounted, ref } from 'vue'

import { getHealth } from '@/services/api'

const state = ref('loading') // 'loading', 'connected' or 'error'
const errorMessage = ref('')

onMounted(async () => {
  try {
    await getHealth()
    state.value = 'connected'
  } catch (error) {
    errorMessage.value = error.message
    state.value = 'error'
  }
})
</script>

<template>
  <v-container>
    <h1>Licitații live</h1>
    <v-alert v-if="state === 'loading'" type="info">Se verifică conexiunea cu serverul…</v-alert>
    <v-alert v-else-if="state === 'connected'" type="success">Serverul este conectat.</v-alert>
    <v-alert v-else type="error">{{ errorMessage }}</v-alert>
  </v-container>
</template>
