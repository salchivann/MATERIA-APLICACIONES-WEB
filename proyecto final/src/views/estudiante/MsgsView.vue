<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { DB, sesionActual, sesionReactiva, nombrePro, iniciales, fechaBonita, fechaHoy, crearMensaje, marcarMensajesLeidos } from '../../stores/db.js'
import { useAviso } from '../../composables/useAviso.js'
import MenuLateral from '../../components/MenuLateral.vue'

const router = useRouter()
const { aviso } = useAviso()
const sesion = sesionActual()
if (!sesion || sesion.rol !== 'alumno') router.replace('/')

const yo = sesionReactiva.linkedId
const vista = ref('bandeja')
const profesionalActivo = ref(null)
const nuevoMensaje = ref('')

const sinLeerTotal = computed(() =>
  DB.mensajes.filter(m => m.alumno === yo && m.de === 'pro' && !m.leido).length
)

const contadorTexto = computed(() =>
  sinLeerTotal.value === 0 ? '' : `(${sinLeerTotal.value} sin leer)`
)

function contactos() {
  const ids = []
  DB.citas.forEach(c => { if (c.alumno === yo && !ids.includes(c.profesional)) ids.push(c.profesional) })
  DB.mensajes.forEach(m => { if (m.alumno === yo && !ids.includes(m.profesional)) ids.push(m.profesional) })
  return ids
}

function mensajesDe(profesional) {
  return DB.mensajes
    .filter(m => m.alumno === yo && m.profesional === profesional)
    .slice()
    .sort((a, b) => a.fecha === b.fecha ? a.id - b.id : a.fecha.localeCompare(b.fecha))
}

function noLeidosDe(profesional) {
  return DB.mensajes.filter(m => m.alumno === yo && m.profesional === profesional && m.de === 'pro' && !m.leido).length
}

async function abrirChat(profesional) {
  try {
    await marcarMensajesLeidos({ alumno: yo, profesional, de: 'pro' })
  } catch (e) { /* no-op */ }
  profesionalActivo.value = profesional
  vista.value = 'chat'
}

function volverBandeja() {
  vista.value = 'bandeja'
  profesionalActivo.value = null
}

async function enviar() {
  const texto = nuevoMensaje.value.trim()
  if (!texto) { aviso('Escribe un mensaje', 'err'); return }
  const msgs = mensajesDe(profesionalActivo.value)
  const ultimo = msgs[msgs.length - 1]
  try {
    await crearMensaje({
      de: 'alumno',
      alumno: yo,
      profesional: profesionalActivo.value,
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

function teclaEnter(e) {
  if (e.key === 'Enter') enviar()
}
</script>

<template>
  <div class="app">
    <MenuLateral rol="alumno" pagina-activa="msgs">
      <h1>Mensajes <small style="font-weight:400;font-size:0.85rem;color:var(--gris)">{{ contadorTexto }}</small></h1>

      <!-- BANDEJA -->
      <div v-if="vista === 'bandeja'" class="tarjeta">
        <p v-if="contactos().length === 0" class="vacio">Agenda una cita para poder escribirle a un profesional.</p>
        <div v-else class="bandeja">
          <div
            v-for="id in contactos()"
            :key="id"
            class="chat-fila"
            @click="abrirChat(id)"
          >
            <div class="avatar">{{ iniciales(nombrePro(id)) }}</div>
            <div class="datos">
              <div class="nombre">{{ nombrePro(id) }}</div>
              <div class="ultimo">{{ mensajesDe(id).length ? mensajesDe(id)[mensajesDe(id).length-1].texto : 'Sin mensajes' }}</div>
            </div>
            <div class="fecha">{{ mensajesDe(id).length ? fechaBonita(mensajesDe(id)[mensajesDe(id).length-1].fecha) : '' }}</div>
            <span v-if="noLeidosDe(id) > 0" class="noleidos">{{ noLeidosDe(id) }}</span>
          </div>
        </div>
      </div>

      <!-- CHAT -->
      <div v-else class="tarjeta">
        <div class="chat-cabecera">
          <button class="btn-gris btn-chico" @click="volverBandeja">← Volver</button>
          <strong>{{ nombrePro(profesionalActivo) }}</strong>
        </div>
        <div class="burbujas">
          <p v-if="mensajesDe(profesionalActivo).length === 0" class="vacio">Aun no hay mensajes. Escribe el primero.</p>
          <div
            v-for="m in mensajesDe(profesionalActivo)"
            :key="m.id"
            :class="['burbuja', m.de === 'alumno' ? 'burbuja-yo' : 'burbuja-otro']"
          >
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


