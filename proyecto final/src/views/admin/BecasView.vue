<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { DB, sesionActual, nombreAlumno, nombreBeca, fechaBonita, actualizarPostulacion } from '../../stores/db.js'
import { useAviso } from '../../composables/useAviso.js'
import MenuLateral from '../../components/MenuLateral.vue'

const router = useRouter()
const { aviso } = useAviso()
const sesion = sesionActual()
if (!sesion || sesion.rol !== 'admin') router.replace('/')

const postulacionesOrdenadas = computed(() =>
  DB.postulaciones.slice().sort((a, b) => b.fecha.localeCompare(a.fecha))
)

async function resolver(id, estado) {
  try {
    await actualizarPostulacion(id, { estado })
    aviso('Postulacion ' + estado.toLowerCase(), 'inf')
  } catch (e) {
    aviso('Error: ' + e.message, 'err')
  }
}
</script>

<template>
  <div class="app">
    <MenuLateral rol="admin" pagina-activa="becas">
      <h1>Becas y postulaciones</h1>
      <div class="tarjeta">
        <h2>Becas</h2>
        <div class="tabla">
          <table>
            <thead><tr><th>Nombre</th><th>Cobertura</th><th>Cupos</th><th>Estado</th><th>Postulaciones</th></tr></thead>
            <tbody>
              <tr v-for="beca in DB.becas" :key="beca.id">
                <td>{{ beca.nombre }}</td>
                <td>{{ beca.cobertura }}</td>
                <td>{{ beca.cupos }}</td>
                <td><span :class="['estado', beca.estado === 'Abierta' ? 'e-ok' : 'e-no']">{{ beca.estado }}</span></td>
                <td>{{ DB.postulaciones.filter(p => p.beca === beca.id).length }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div class="tarjeta">
        <h2>Postulaciones</h2>
        <p v-if="postulacionesOrdenadas.length === 0" class="vacio">No hay postulaciones.</p>
        <div v-for="p in postulacionesOrdenadas" :key="p.id" class="item">
          <div class="mini">
            <strong>{{ nombreAlumno(p.alumno) }}</strong>
            · {{ nombreBeca(p.beca) }} · {{ fechaBonita(p.fecha) }}
          </div>
          <p>{{ p.motivo }}</p>
          <div v-if="p.documentos && p.documentos.length" class="mini">{{ p.documentos.length }} documentos adjuntos</div>
          <div>
            <span :class="['estado', p.estado === 'Aprobada' ? 'e-ok' : p.estado === 'Rechazada' ? 'e-no' : 'e-proc']">{{ p.estado }}</span>
            <template v-if="p.estado === 'En proceso'">
              <button class="btn-chico" style="margin-left:8px" @click="resolver(p.id, 'Aprobada')">Aprobar</button>
              <button class="btn-rojo btn-chico" @click="resolver(p.id, 'Rechazada')">Rechazar</button>
            </template>
          </div>
        </div>
      </div>
    </MenuLateral>
  </div>
</template>
