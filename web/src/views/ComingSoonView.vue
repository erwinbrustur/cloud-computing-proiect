<script setup>
defineProps({
  title: { type: String, required: true },
})
</script>

<template>
  <v-container>
    <h1>{{ title }}</h1>
    <p>În curând</p>
  </v-container>
</template>
