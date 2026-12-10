<script setup lang="ts">
const getWelcomeMessage = (): string => 'Bienvenido a SaaS Template'
</script>

<template>
  <main>
    <h1>{{ getWelcomeMessage() }}</h1>
  </main>
</template>
