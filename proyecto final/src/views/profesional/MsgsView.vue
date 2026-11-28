<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { DB, sesionActual, sesionReactiva, nombreAlumno, iniciales, fechaBonita, fechaHoy, crearMensaje, marcarMensajesLeidos } from '../../stores/db.js'
import { useAviso } from '../../composables/useAviso.js'
import MenuLateral from '../../components/MenuLateral.vue'

const router = useRouter()
const { aviso } = useAviso()
const sesion = sesionActual()
if (!sesion || sesion.rol !== 'profesional') router.replace('/')

const yo = sesionReactiva.linkedId
const vista = ref('bandeja')
const alumnoActivo = ref(null)
const nuevoMensaje = ref('')

const sinLeerTotal = computed(() =>
  DB.mensajes.filter(m => m.profesional === yo && m.de === 'alumno' && !m.leido).length
)
const contadorTexto = computed(() => sinLeerTotal.value === 0 ? '' : `(${sinLeerTotal.value} sin leer)`)

function contactos() {
  const ids = []
  DB.citas.forEach(c => { if (c.profesional === yo && !ids.includes(c.alumno)) ids.push(c.alumno) })
  DB.mensajes.forEach(m => { if (m.profesional === yo && !ids.includes(m.alumno)) ids.push(m.alumno) })
  return ids
}

function mensajesDe(alumno) {
  return DB.mensajes
    .filter(m => m.profesional === yo && m.alumno === alumno)
    .slice()
    .sort((a, b) => a.fecha === b.fecha ? a.id - b.id : a.fecha.localeCompare(b.fecha))
}

function noLeidosDe(alumno) {
  return DB.mensajes.filter(m => m.profesional === yo && m.alumno === alumno && m.de === 'alumno' && !m.leido).length
}

async function abrirChat(alumno) {
  try {
    await marcarMensajesLeidos({ alumno, profesional: yo, de: 'alumno' })
  } catch (e) { /* no-op */ }
  alumnoActivo.value = alumno
  vista.value = 'chat'
}

function volverBandeja() {
  vista.value = 'bandeja'
  alumnoActivo.value = null
}

async function enviar() {
  const texto = nuevoMensaje.value.trim()
  if (!texto) { aviso('Escribe un mensaje', 'err'); return }
  const msgs = mensajesDe(alumnoActivo.value)
  const ultimo = msgs[msgs.length - 1]
  try {
    await crearMensaje({
      de: 'pro',
      alumno: alumnoActivo.value,
      profesional: yo,
      asunto: ultimo ? ultimo.asunto : 'Nuevo mensaje',
      texto,
      fecha: fechaHoy(),
      leido: false
    })
    nuevoMensaje.value = ''
  } catch (e) {
    aviso('Error: ' + e.message, 'err')
  }
}

function teclaEnter(e) { if (e.key === 'Enter') enviar() }
</script>

<template>
  <div class="app">
    <MenuLateral rol="profesional" pagina-activa="msgs">
      <h1>Mensajes <small style="font-weight:400;font-size:0.85rem;color:var(--gris)">{{ contadorTexto }}</small></h1>

      <div v-if="vista === 'bandeja'" class="tarjeta">
        <p v-if="contactos().length === 0" class="vacio">No tienes pacientes para chatear.</p>
        <div v-else class="bandeja">
          <div v-for="id in contactos()" :key="id" class="chat-fila" @click="abrirChat(id)">
            <div class="avatar">{{ iniciales(nombreAlumno(id)) }}</div>
            <div class="datos">
              <div class="nombre">{{ nombreAlumno(id) }}</div>
              <div class="ultimo">{{ mensajesDe(id).length ? mensajesDe(id)[mensajesDe(id).length-1].texto : 'Sin mensajes' }}</div>
            </div>
            <div class="fecha">{{ mensajesDe(id).length ? fechaBonita(mensajesDe(id)[mensajesDe(id).length-1].fecha) : '' }}</div>
            <span v-if="noLeidosDe(id) > 0" class="noleidos">{{ noLeidosDe(id) }}</span>
          </div>
        </div>
      </div>

      <div v-else class="tarjeta">
        <div class="chat-cabecera">
          <button class="btn-gris btn-chico" @click="volverBandeja">← Volver</button>
          <strong>{{ nombreAlumno(alumnoActivo) }}</strong>
        </div>
        <div class="burbujas">
          <p v-if="mensajesDe(alumnoActivo).length === 0" class="vacio">Aun no hay mensajes.</p>
          <div v-for="m in mensajesDe(alumnoActivo)" :key="m.id" :class="['burbuja', m.de === 'pro' ? 'burbuja-yo' : 'burbuja-otro']">
            {{ m.texto }}
            <span class="fecha-mini">{{ fechaBonita(m.fecha) }}</span>
          </div>
        </div>
        <div class="chat-respuesta">
          <input v-model="nuevoMensaje" placeholder="Escribe tu respuesta..." @keydown="teclaEnter">
          <button class="btn-chico" @click="enviar">Enviar</button>
        </div>
      </div>
    </MenuLateral>
  </div>
</template>


