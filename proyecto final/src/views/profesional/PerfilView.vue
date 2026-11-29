<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { sesionActual, sesionReactiva, buscarPro, actualizarProfesional } from '../../stores/db.js'
import { useAviso } from '../../composables/useAviso.js'
import MenuLateral from '../../components/MenuLateral.vue'

const router = useRouter()
const { aviso } = useAviso()
const sesion = sesionActual()
if (!sesion || sesion.rol !== 'profesional') router.replace('/')

const yo = buscarPro(sesionReactiva.linkedId)
const correo = ref(yo?.correo || '')
const cargando = ref(false)

async function guardarPerfil() {
  if (!correo.value.includes('@')) { aviso('Correo no valido', 'err'); return }
  cargando.value = true
  try {
    await actualizarProfesional(yo.id, { correo: correo.value.trim() })
    aviso('Datos guardados', 'ok')
  } catch (e) {
    aviso('Error: ' + e.message, 'err')
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <div class="app">
    <MenuLateral rol="profesional" pagina-activa="perfil">
      <h1>Mi perfil</h1>
      <div class="tarjeta">
        <form @submit.prevent="guardarPerfil">
          <div class="campo"><label>Nombre</label><input :value="yo?.nombre" disabled></div>
          <div class="campo"><label>Area</label><input :value="yo?.area" disabled></div>
          <div class="campo"><label>Correo</label><input v-model="correo" type="email"></div>
          <button type="submit" :disabled="cargando">{{ cargando ? 'Guardando...' : 'Guardar' }}</button>
        </form>
      </div>
    </MenuLateral>
  </div>
</template>

