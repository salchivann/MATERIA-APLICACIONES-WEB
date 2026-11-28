<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { DB, sesionActual, iniciales, fechaBonita, marcarAvisoLeido } from '../../stores/db.js'
import MenuLateral from '../../components/MenuLateral.vue'

const router = useRouter()
const sesion = sesionActual()
if (!sesion || sesion.rol !== 'admin') router.replace('/')

const avisoAbierto = ref(null)

const avisosOrdenados = computed(() =>
  DB.avisos.slice().sort((a, b) => a.fecha === b.fecha ? b.id - a.id : b.fecha.localeCompare(a.fecha))
)

const sinLeer = computed(() => DB.avisos.filter(a => !a.leido).length)
const contadorTexto = computed(() => sinLeer.value === 0 ? '' : `(${sinLeer.value} sin leer)`)

async function abrirAviso(av) {
  avisoAbierto.value = av
  if (!av.leido) {
    try {
      await marcarAvisoLeido(av.id)
    } catch (e) { /* no-op */ }
  }
}

function volver() {
  avisoAbierto.value = null
}
</script>

<template>
  <div class="app">
    <MenuLateral rol="admin" pagina-activa="msgs">
      <h1>Mensajes <small style="font-weight:400;font-size:0.85rem;color:var(--gris)">{{ contadorTexto }}</small></h1>
      <div class="tarjeta">
        <div v-if="avisoAbierto" class="chat-abierto">
          <div class="chat-cabecera">
            <button type="button" class="btn-gris btn-chico" @click="volver">← Volver</button>
            <strong>{{ avisoAbierto.asunto }}</strong>
          </div>
          <div class="burbujas">
            <div class="burbuja burbuja-otro">
              <strong style="display:block;margin-bottom:4px;font-size:0.82rem;opacity:.8">{{ avisoAbierto.de }}</strong>
              {{ avisoAbierto.texto }}
              <span class="fecha-mini">{{ fechaBonita(avisoAbierto.fecha) }}</span>
            </div>
          </div>
          <div class="chat-respuesta">
            <input placeholder="Escribe una respuesta (solo visible aquí)..." disabled style="opacity:.5;cursor:not-allowed">
            <button type="button" class="btn-chico" disabled style="opacity:.5">Enviar</button>
          </div>
        </div>

        <template v-else>
          <p v-if="avisosOrdenados.length === 0" class="vacio">No hay avisos.</p>
          <div
            v-for="a in avisosOrdenados"
            :key="a.id"
            :class="['msg', !a.leido ? 'nuevo' : '']"
            @click="abrirAviso(a)"
          >
            <span class="punto"></span>
            <div class="avatar">{{ iniciales(a.de) }}</div>
            <div class="msg-cuerpo">
              <div class="msg-top">
                <span class="msg-rem">{{ a.de }}</span>
                <span class="msg-fecha">{{ fechaBonita(a.fecha) }}</span>
              </div>
              <div class="msg-asunto">{{ a.asunto }}</div>
              <div class="msg-txt">{{ a.texto }}</div>
            </div>
          </div>
        </template>
      </div>
    </MenuLateral>
  </div>
</template>
