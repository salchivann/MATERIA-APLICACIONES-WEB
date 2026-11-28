<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { DB, sesionActual, sesionReactiva, buscarBeca, nombreBeca, crearPostulacion, fechaHoy, fechaBonita } from '../../stores/db.js'
import { useAviso } from '../../composables/useAviso.js'
import MenuLateral from '../../components/MenuLateral.vue'

const router = useRouter()
const { aviso } = useAviso()
const sesion = sesionActual()
if (!sesion || sesion.rol !== 'alumno') router.replace('/')

const yo = sesionReactiva.linkedId

const modalAbierto = ref(false)
const becaElegida = ref(null)
const motivoModal = ref('')
const eMotivo = ref('')
const eDocs = ref('')
const docs = ref([false, false, false])
const cargando = ref(false)

const DOCS = ['Certificado de matricula', 'Declaracion de ingresos', 'Fotografia reciente']

const misPostulaciones = computed(() => DB.postulaciones.filter(p => p.alumno === yo))

function abrirPostulacion(becaId) {
  const beca = buscarBeca(becaId)
  if (!beca || beca.estado !== 'Abierta') return
  if (misPostulaciones.value.some(p => p.beca === becaId)) return
  becaElegida.value = beca
  motivoModal.value = ''
  eMotivo.value = ''
  eDocs.value = ''
  docs.value = [false, false, false]
  modalAbierto.value = true
}

function cerrarModal() {
  modalAbierto.value = false
  becaElegida.value = null
}

async function postular() {
  eMotivo.value = ''
  eDocs.value = ''
  if (motivoModal.value.trim().length < 5) {
    eMotivo.value = 'Escribe un motivo de al menos 5 letras.'
    return
  }
  if (docs.value.some(d => !d)) {
    eDocs.value = 'Marca todos los documentos que adjuntas.'
    return
  }

  const becaId = becaElegida.value.id
  if (misPostulaciones.value.some(p => p.beca === becaId)) {
    aviso('Ya te postulaste a esta beca', 'err')
    cerrarModal()
    return
  }

  cargando.value = true
  try {
    await crearPostulacion({
      alumno: yo,
      beca: becaId,
      motivo: motivoModal.value.trim(),
      documentos: DOCS.filter((_, i) => docs.value[i]),
      estado: 'En proceso',
      fecha: fechaHoy()
    })
    cerrarModal()
    aviso('Postulacion enviada', 'ok')
  } catch (e) {
    aviso('Error: ' + e.message, 'err')
  } finally {
    cargando.value = false
  }
}

function clickFuera(e) {
  if (e.target === e.currentTarget) cerrarModal()
}

function teclaEsc(e) {
  if (e.key === 'Escape' && modalAbierto.value) cerrarModal()
}
</script>

<template>
  <div class="app" @keydown="teclaEsc">
    <MenuLateral rol="alumno" pagina-activa="becas">
      <h1>Becas</h1>

      <div class="tarjeta">
        <h2>Becas disponibles</h2>
        <div id="lista">
          <div v-for="beca in DB.becas" :key="beca.id" class="item">
            <div class="mini">{{ beca.cobertura }} · {{ beca.cupos }} cupos · {{ beca.estado }}</div>
            <strong>{{ beca.nombre }}</strong>
            <div style="margin-top:5px">
              <span v-if="misPostulaciones.some(p => p.beca === beca.id)" class="estado e-proc">Ya postulado</span>
              <span v-else-if="beca.estado !== 'Abierta'" class="estado e-no">Cerrada</span>
              <button v-else class="btn-chico" @click="abrirPostulacion(beca.id)">Postular</button>
            </div>
          </div>
        </div>
      </div>

      <div class="tarjeta">
        <h2>Mis postulaciones</h2>
        <p v-if="misPostulaciones.length === 0" class="vacio">Aun no te has postulado.</p>
        <div v-for="p in misPostulaciones" :key="p.id" class="item">
          <div class="mini">Postulada el {{ fechaBonita(p.fecha) }}</div>
          <strong>{{ nombreBeca(p.beca) }}</strong>
          <p>{{ p.motivo }}</p>
          <div v-if="p.documentos && p.documentos.length" class="mini">{{ p.documentos.length }} documentos adjuntos</div>
          <span class="estado e-proc">{{ p.estado }}</span>
        </div>
      </div>
    </MenuLateral>
  </div>

  <!-- Modal -->
  <div v-if="modalAbierto" class="modal abierto" @click="clickFuera">
    <div class="modal-caja">
      <div class="modal-cabecera">
        <h2>Postulacion</h2>
        <button class="modal-cerrar" @click="cerrarModal">×</button>
      </div>
      <div class="modal-cuerpo">
        <div class="beca-info" v-if="becaElegida">
          <div class="beca-icono">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>
          </div>
          <div>
            <strong>{{ becaElegida.nombre }}</strong>
            <p>{{ becaElegida.cobertura }} · {{ becaElegida.cupos }} cupos</p>
          </div>
        </div>
        <form id="f-postular" @submit.prevent="postular">
          <div class="campo">
            <label>Motivo de postulacion</label>
            <textarea v-model="motivoModal"></textarea>
            <small>{{ eMotivo }}</small>
          </div>
          <div class="campo">
            <label>Documentos a adjuntar</label>
            <label v-for="(doc, i) in DOCS" :key="i" class="doc">
              <input type="checkbox" class="doc-check" v-model="docs[i]">
              <span>{{ doc }}</span>
            </label>
            <small>{{ eDocs }}</small>
          </div>
        </form>
      </div>
      <div class="modal-pie">
        <button class="btn-gris" @click="cerrarModal">Cancelar</button>
        <button @click="postular" :disabled="cargando">{{ cargando ? 'Enviando...' : 'Enviar postulacion' }}</button>
      </div>
    </div>
  </div>
</template>


