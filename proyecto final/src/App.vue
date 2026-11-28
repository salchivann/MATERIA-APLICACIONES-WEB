<template>
  <AvisoFlotante />
  <RouterView v-if="store.listo" />
  <div v-else class="cargando-inicial">
    <div class="spinner"></div>
    <p>Conectando...</p>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useDB } from './stores/db'
import AvisoFlotante from './components/AvisoFlotante.vue'

const store = useDB()

onMounted(async () => {
  await store.cargar()
})
</script>

<style>
.cargando-inicial {
  position: fixed; inset: 0;
  background: #0f172a;
  display: flex; align-items: center; justify-content: center;
  flex-direction: column; gap: 12px;
}
.cargando-inicial p { color: #94a3b8; font-family: sans-serif; font-size: 14px; margin: 0; }
.spinner {
  width: 40px; height: 40px;
  border: 4px solid #334155;
  border-top-color: #6366f1;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>
