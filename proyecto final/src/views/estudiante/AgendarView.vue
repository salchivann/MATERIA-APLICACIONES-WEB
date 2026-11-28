<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { DB, sesionActual, sesionReactiva, buscarServicio, crearCita, fechaHoy } from '../../stores/db.js'
import { useAviso } from '../../composables/useAviso.js'
import MenuLateral from '../../components/MenuLateral.vue'

const router = useRouter()
const { aviso } = useAviso()
const sesion = sesionActual()
if (!sesion || sesion.rol !== 'alumno') router.replace('/')

const yo = sesionReactiva.linkedId

const HORAS = ['08:00','08:45','09:30','10:15','11:00','11:45','14:00','14:45','15:30','16:15']

const servicio = ref('')
const fecha = ref('')
const hora = ref('')
const motivo = ref('')
const eServicio = ref('')
const eFecha = ref('')
const eHora = ref('')
const eMotivo = ref('')
const cargando = ref(false)

async function agendar() {
  eServicio.value = ''
  eFecha.value = ''
  eHora.value = ''
  eMotivo.value = ''
  let hayError = false

  if (!servicio.value) { eServicio.value = 'Elige un servicio'; hayError = true }
  if (!fecha.value) { eFecha.value = 'Elige una fecha'; hayError = true }
  if (fecha.value && fecha.value < fechaHoy()) { eFecha.value = 'La fecha ya paso'; hayError = true }
  if (!hora.value) { eHora.value = 'Elige una hora'; hayError = true }
  if (motivo.value.trim().length < 5) { eMotivo.value = 'Escribe al menos 5 letras'; hayError = true }

  if (hayError) { aviso('Revisa los campos', 'err'); return }

  const srv = buscarServicio(servicio.value)
  const profesional = srv.profesional

  const ocupada = DB.citas.some(c =>
    c.profesional === profesional &&
    c.fecha === fecha.value &&
    c.hora === hora.value &&
    c.estado !== 'Cancelada'
  )

  if (ocupada) { eHora.value = 'Esa hora ya esta ocupada'; aviso('Revisa los campos', 'err'); return }

  cargando.value = true
  try {
    await crearCita({
      alumno: yo,
      servicio: servicio.value,
      profesional,
      fecha: fecha.value,
      hora: hora.value,
      motivo: motivo.value.trim(),
      estado: 'Pendiente',
      nota: ''
    })
    aviso('Cita agendada', 'ok')
    setTimeout(() => router.push('/estudiante/citas'), 400)
  } catch (e) {
    aviso('Error al agendar: ' + e.message, 'err')
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <div class="app">
    <MenuLateral rol="alumno" pagina-activa="agendar">
      <h1>Agendar cita</h1>
      <div class="tarjeta">
        <form @submit.prevent="agendar">
          <div class="campo">
            <label>Servicio</label>
            <select v-model="servicio" @change="eServicio = ''">
              <option value="">Elige un servicio</option>
              <option v-for="s in DB.servicios" :key="s.id" :value="s.id">{{ s.nombre }}</option>
            </select>
            <small>{{ eServicio }}</small>
          </div>
          <div class="campo">
            <label>Fecha</label>
            <input type="date" v-model="fecha" :min="fechaHoy()" @change="eFecha = ''">
            <small>{{ eFecha }}</small>
          </div>
          <div class="campo">
            <label>Hora</label>
            <select v-model="hora" @change="eHora = ''">
              <option value="">Elige una hora</option>
              <option v-for="h in HORAS" :key="h" :value="h">{{ h }}</option>
            </select>
            <small>{{ eHora }}</small>
          </div>
          <div class="campo">
            <label>Motivo</label>
            <textarea v-model="motivo" @input="eMotivo = ''"></textarea>
            <small>{{ eMotivo }}</small>
          </div>
          <button type="submit" :disabled="cargando">{{ cargando ? 'Guardando...' : 'Agendar' }}</button>
        </form>
      </div>
    </MenuLateral>
  </div>
</template>


