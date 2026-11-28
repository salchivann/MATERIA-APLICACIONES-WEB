<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { DB, sesionActual, sesionReactiva, nombreServicio, nombrePro, fechaBonita, estadoClase, actualizarCita } from '../../stores/db.js'
import { useAviso } from '../../composables/useAviso.js'
import MenuLateral from '../../components/MenuLateral.vue'

const router = useRouter()
const { aviso } = useAviso()
const sesion = sesionActual()
if (!sesion || sesion.rol !== 'alumno') router.replace('/')

const yo = sesionReactiva.linkedId

const citas = computed(() =>
  DB.citas
    .filter(c => c.alumno === yo)
    .slice()
    .sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora))
)

async function cancelar(id) {
  const cita = DB.citas.find(c => c.id === id)
  if (!cita || cita.alumno !== yo || cita.estado !== 'Pendiente') return
  if (!confirm('Cancelar esta cita?')) return
  try {
    await actualizarCita(id, { estado: 'Cancelada' })
    aviso('Cita cancelada', 'inf')
  } catch (e) {
    aviso('Error: ' + e.message, 'err')
  }
}
</script>

<template>
  <div class="app">
    <MenuLateral rol="alumno" pagina-activa="citas">
      <h1>Mis citas</h1>
      <div class="tabla">
        <table>
          <thead>
            <tr>
              <th>Fecha</th><th>Hora</th><th>Servicio</th>
              <th>Profesional</th><th>Motivo</th><th>Estado</th><th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="citas.length === 0">
              <td colspan="7" class="vacio">No tienes citas.</td>
            </tr>
            <tr v-for="c in citas" :key="c.id">
              <td>{{ fechaBonita(c.fecha) }}</td>
              <td>{{ c.hora }}</td>
              <td>{{ nombreServicio(c.servicio) }}</td>
              <td>{{ nombrePro(c.profesional) }}</td>
              <td>{{ c.motivo }}</td>
              <td><span :class="['estado', estadoClase(c.estado)]">{{ c.estado }}</span></td>
              <td>
                <button v-if="c.estado === 'Pendiente'" class="btn-rojo btn-chico" @click="cancelar(c.id)">
                  Cancelar
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </MenuLateral>
  </div>
</template>


