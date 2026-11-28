<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { DB, sesionActual, sesionReactiva, buscarPro, nombreAlumno, nombreServicio, fechaBonita, estadoClase, actualizarProfesional } from '../../stores/db.js'
import { useAviso } from '../../composables/useAviso.js'
import MenuLateral from '../../components/MenuLateral.vue'

const router = useRouter()
const { aviso } = useAviso()
const sesion = sesionActual()
if (!sesion || sesion.rol !== 'profesional') router.replace('/')

const yo = buscarPro(sesionReactiva.linkedId)
const correo = ref(yo?.correo || '')
const cargando = ref(false)

const citasAgendadas = computed(() =>
  DB.citas
    .filter(c => c.profesional === yo?.id)
    .slice()
    .sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora))
)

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
      <div class="tarjeta">
        <h2>Citas agendadas</h2>
        <div class="tabla">
          <table>
            <thead><tr><th>Fecha</th><th>Hora</th><th>Paciente</th><th>Servicio</th><th>Estado</th></tr></thead>
            <tbody>
              <tr v-if="citasAgendadas.length === 0"><td colspan="5" class="vacio">No tienes citas agendadas.</td></tr>
              <tr v-for="c in citasAgendadas" :key="c.id">
                <td>{{ fechaBonita(c.fecha) }}</td>
                <td>{{ c.hora }}</td>
                <td>{{ nombreAlumno(c.alumno) }}</td>
                <td>{{ nombreServicio(c.servicio) }}</td>
                <td><span :class="['estado', estadoClase(c.estado)]">{{ c.estado }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </MenuLateral>
  </div>
</template>


