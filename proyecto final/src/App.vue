<template>
  <AvisoFlotante />
  <RouterView />
</template>

<script setup>
import { onMounted } from 'vue'
import { useDB } from './stores/db'
import AvisoFlotante from './components/AvisoFlotante.vue'

const store = useDB()

onMounted(() => {
  store.cargar()
})
</script>