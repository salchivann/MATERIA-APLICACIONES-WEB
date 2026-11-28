<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { DB, sesionActual, nombreAlumno, nombrePro, nombreServicio, fechaBonita, estadoClase } from '../../stores/db.js'
import MenuLateral from '../../components/MenuLateral.vue'

const router = useRouter()
const sesion = sesionActual()
if (!sesion || sesion.rol !== 'admin') router.replace('/')

const filtroEstado = ref('')
const filtroServicio = ref('')

const citas = computed(() => {
  let lista = DB.citas.slice()
  if (filtroEstado.value) lista = lista.filter(c => c.estado === filtroEstado.value)
  if (filtroServicio.value) lista = lista.filter(c => c.servicio === filtroServicio.value)
  return lista.sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora))
})

const totalCitas = computed(() => DB.citas.length)
const pendientes = computed(() => DB.citas.filter(c => c.estado === 'Pendiente').length)
const atendidas = computed(() => DB.citas.filter(c => c.estado === 'Atendida').length)
const totalAlumnos = computed(() => DB.alumnos.length)
</script>

<template>
  <div class="app">
    <MenuLateral rol="admin" pagina-activa="registros">
      <h1>Registros</h1>
      <div class="resumen">
        <div class="res"><span class="num">{{ totalCitas }}</span><span class="txt">Citas</span></div>
        <div class="res"><span class="num">{{ pendientes }}</span><span class="txt">Pendientes</span></div>
        <div class="res"><span class="num">{{ atendidas }}</span><span class="txt">Atendidas</span></div>
        <div class="res"><span class="num">{{ totalAlumnos }}</span><span class="txt">Alumnos</span></div>
      </div>
      <div class="tarjeta">
        <div class="fila-campos filtros">
          <div class="campo">
            <label>Estado</label>
            <select v-model="filtroEstado">
              <option value="">Todos</option>
              <option>Pendiente</option><option>Atendida</option><option>Cancelada</option>
            </select>
          </div>
          <div class="campo">
            <label>Servicio</label>
            <select v-model="filtroServicio">
              <option value="">Todos</option>
              <option v-for="s in DB.servicios" :key="s.id" :value="s.id">{{ s.nombre }}</option>
            </select>
          </div>
        </div>
        <div class="tabla">
          <table>
            <thead><tr><th>Fecha</th><th>Hora</th><th>Alumno</th><th>Servicio</th><th>Profesional</th><th>Estado</th></tr></thead>
            <tbody>
              <tr v-if="citas.length === 0"><td colspan="6" class="vacio">No hay citas.</td></tr>
              <tr v-for="c in citas" :key="c.id">
                <td>{{ fechaBonita(c.fecha) }}</td>
                <td>{{ c.hora }}</td>
                <td>{{ nombreAlumno(c.alumno) }}</td>
                <td>{{ nombreServicio(c.servicio) }}</td>
                <td>{{ nombrePro(c.profesional) }}</td>
                <td><span :class="['estado', estadoClase(c.estado)]">{{ c.estado }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </MenuLateral>
  </div>
</template>
