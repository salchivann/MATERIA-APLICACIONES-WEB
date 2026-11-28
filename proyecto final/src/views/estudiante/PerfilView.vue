<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { sesionActual, sesionReactiva, buscarAlumno, actualizarAlumno } from '../../stores/db.js'
import { useAviso } from '../../composables/useAviso.js'
import MenuLateral from '../../components/MenuLateral.vue'

const router = useRouter()
const { aviso } = useAviso()
const sesion = sesionActual()
if (!sesion || sesion.rol !== 'alumno') router.replace('/')

const yo = buscarAlumno(sesionReactiva.linkedId)

const correo = ref(yo?.correo || '')
const telefono = ref(yo?.telefono || '')
const cargando = ref(false)

async function guardarPerfil() {
  const soloNumeros = telefono.value.replace(/\D/g, '')
  if (soloNumeros.length < 7 || soloNumeros.length > 15) {
    aviso('Telefono no valido', 'err')
    return
  }
  cargando.value = true
  try {
    await actualizarAlumno(yo.id, { correo: correo.value.trim(), telefono: telefono.value.trim() })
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
    <MenuLateral rol="alumno" pagina-activa="perfil">
      <h1>Mi perfil</h1>
      <div class="tarjeta">
        <form @submit.prevent="guardarPerfil">
          <div class="campo">
            <label>Nombre completo</label>
            <input :value="yo?.nombre" disabled>
          </div>
          <div class="campo">
            <label>Cedula</label>
            <input :value="yo?.cedula" disabled>
          </div>
          <div class="campo">
            <label>Carrera · Semestre</label>
            <input :value="(yo?.carrera || '') + ' · ' + (yo?.semestre || '') + ' semestre'" disabled>
          </div>
          <div class="campo">
            <label>Correo</label>
            <input v-model="correo" type="email">
          </div>
          <div class="campo">
            <label>Telefono</label>
            <input v-model="telefono">
          </div>
          <button type="submit" :disabled="cargando">{{ cargando ? 'Guardando...' : 'Guardar' }}</button>
        </form>
      </div>
    </MenuLateral>
  </div>
</template>


