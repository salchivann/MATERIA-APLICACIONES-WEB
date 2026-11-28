<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { DB, sesionActual, sesionReactiva, nombreAlumno, nombreServicio, fechaBonita, fechaHoy } from '../../stores/db.js'
import MenuLateral from '../../components/MenuLateral.vue'

const router = useRouter()
const sesion = sesionActual()
if (!sesion || sesion.rol !== 'alumno') router.replace('/')

const yo = sesionReactiva.linkedId

const misCitas = computed(() => DB.citas.filter(c => c.alumno === yo))
const pendientes = computed(() => misCitas.value.filter(c => c.estado === 'Pendiente'))
const atendidas = computed(() => misCitas.value.filter(c => c.estado === 'Atendida'))
const postulaciones = computed(() => DB.postulaciones.filter(p => p.alumno === yo))

const proximas = computed(() =>
  pendientes.value
    .filter(c => c.fecha >= fechaHoy())
    .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))
)

const saludo = computed(() => 'Hola, ' + nombreAlumno(yo))
</script>

<template>
  <div class="app">
    <MenuLateral rol="alumno" pagina-activa="inicio">
      <h1>{{ saludo }}</h1>
      <p style="color:var(--gris);margin:0 0 10px">Resumen</p>
      <div class="resumen">
        <div class="res">
          <span class="num">{{ pendientes.length }}</span>
          <span class="txt">Pendientes</span>
        </div>
        <div class="res">
          <span class="num">{{ atendidas.length }}</span>
          <span class="txt">Atendidas</span>
        </div>
        <div class="res">
          <span class="num">{{ postulaciones.length }}</span>
          <span class="txt">Postulaciones</span>
        </div>
      </div>

      <div class="tarjeta">
        <h2>Proximas citas</h2>
        <p v-if="proximas.length === 0" class="vacio">No tienes citas proximas.</p>
        <div v-else class="tabla">
          <table>
            <thead>
              <tr><th>Fecha</th><th>Hora</th><th>Servicio</th><th>Estado</th></tr>
            </thead>
            <tbody>
              <tr v-for="c in proximas" :key="c.id">
                <td>{{ fechaBonita(c.fecha) }}</td>
                <td>{{ c.hora }}</td>
                <td>{{ nombreServicio(c.servicio) }}</td>
                <td><span class="estado e-proc">{{ c.estado }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </MenuLateral>
  </div>
</template>


