<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { DB, sesionActual, sesionReactiva, nombreAlumno, nombrePro, fechaBonita, fechaHoy, estadoClase } from '../../stores/db.js'
import MenuLateral from '../../components/MenuLateral.vue'

const router = useRouter()
const sesion = sesionActual()
if (!sesion || sesion.rol !== 'profesional') router.replace('/')

const yo = sesionReactiva.linkedId

const misCitas = computed(() => DB.citas.filter(c => c.profesional === yo))
const pendientes = computed(() => misCitas.value.filter(c => c.estado === 'Pendiente'))
const atendidas = computed(() => misCitas.value.filter(c => c.estado === 'Atendida'))
const citasHoy = computed(() => misCitas.value.filter(c => c.fecha === fechaHoy() && c.estado !== 'Cancelada'))

const citasHoyOrdenadas = computed(() =>
  citasHoy.value.slice().sort((a, b) => a.hora.localeCompare(b.hora))
)

const saludo = computed(() => 'Hola, ' + nombrePro(yo))
</script>

<template>
  <div class="app">
    <MenuLateral rol="profesional" pagina-activa="inicio">
      <h1>{{ saludo }}</h1>
      <p style="color:var(--gris);margin:0 0 10px">Resumen</p>
      <div class="resumen">
        <div class="res"><span class="num">{{ citasHoy.length }}</span><span class="txt">Citas hoy</span></div>
        <div class="res"><span class="num">{{ pendientes.length }}</span><span class="txt">Pendientes</span></div>
        <div class="res"><span class="num">{{ atendidas.length }}</span><span class="txt">Atendidas</span></div>
      </div>
      <div class="tarjeta">
        <h2>Citas de hoy</h2>
        <p v-if="citasHoyOrdenadas.length === 0" class="vacio">No tienes citas para hoy.</p>
        <div v-else class="tabla">
          <table>
            <thead><tr><th>Hora</th><th>Paciente</th><th>Motivo</th><th>Estado</th></tr></thead>
            <tbody>
              <tr v-for="c in citasHoyOrdenadas" :key="c.id">
                <td>{{ c.hora }}</td>
                <td>{{ nombreAlumno(c.alumno) }}</td>
                <td>{{ c.motivo }}</td>
                <td><span :class="['estado', estadoClase(c.estado)]">{{ c.estado }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </MenuLateral>
  </div>
</template>


