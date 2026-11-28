<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { DB, sesionActual, buscarServicio, nombrePro, crearServicio, actualizarServicio, eliminarServicio } from '../../stores/db.js'
import { useAviso } from '../../composables/useAviso.js'
import MenuLateral from '../../components/MenuLateral.vue'

const router = useRouter()
const { aviso } = useAviso()
const sesion = sesionActual()
if (!sesion || sesion.rol !== 'admin') router.replace('/')

const editandoId = ref('')
const tituloForm = ref('Agregar')
const errorForm = ref('')
const errorLista = ref('')
const nombre = ref('')
const profesional = ref('')
const cargando = ref(false)

const servicios = computed(() =>
  DB.servicios.map(s => ({ ...s, cantidadCitas: DB.citas.filter(c => c.servicio === s.id).length }))
)

function limpiar() {
  editandoId.value = ''; tituloForm.value = 'Agregar'
  errorForm.value = ''; nombre.value = ''; profesional.value = ''
}

function editar(id) {
  const servicio = buscarServicio(id)
  if (!servicio) return
  editandoId.value = id
  tituloForm.value = 'Editar'
  errorForm.value = ''; errorLista.value = ''
  nombre.value = servicio.nombre
  profesional.value = servicio.profesional
  window.scrollTo(0, 0)
}

async function eliminar(id) {
  const servicio = buscarServicio(id)
  if (!servicio) return
  errorLista.value = ''
  if (DB.citas.some(c => c.servicio === id)) { errorLista.value = 'No se puede borrar: tiene citas'; return }
  if (!confirm('Borrar el servicio ' + servicio.nombre + '?')) return
  cargando.value = true
  try {
    await eliminarServicio(id)
    aviso('Servicio borrado', 'inf')
  } catch (e) {
    aviso('Error: ' + e.message, 'err')
  } finally {
    cargando.value = false
  }
}

async function guardarForm() {
  errorForm.value = ''; errorLista.value = ''
  const nombreNuevo = nombre.value.trim()
  if (nombreNuevo.length < 3) { errorForm.value = 'El nombre es muy corto'; return }
  const repetido = DB.servicios.some(s => {
    if (s.nombre.toLowerCase() !== nombreNuevo.toLowerCase()) return false
    return !editandoId.value || s.id !== editandoId.value
  })
  if (repetido) { errorForm.value = 'Ese servicio ya existe'; return }
  if (!profesional.value) { errorForm.value = 'Elige un encargado'; return }

  cargando.value = true
  try {
    if (editandoId.value) {
      await actualizarServicio(editandoId.value, { nombre: nombreNuevo, profesional: profesional.value })
      aviso('Servicio guardado', 'ok')
    } else {
      await crearServicio({ nombre: nombreNuevo, profesional: profesional.value })
      aviso('Servicio agregado', 'ok')
    }
    limpiar()
  } catch (e) {
    aviso('Error: ' + e.message, 'err')
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <div class="app">
    <MenuLateral rol="admin" pagina-activa="servicios">
      <h1>Servicios</h1>
      <div class="tarjeta">
        <h2>{{ tituloForm }}</h2>
        <form @submit.prevent="guardarForm">
          <div class="campo"><label>Nombre del servicio</label><input v-model="nombre"></div>
          <div class="campo">
            <label>Profesional encargado</label>
            <select v-model="profesional">
              <option value="">Elige un profesional</option>
              <option v-for="p in DB.profesionales" :key="p.id" :value="p.id">{{ p.nombre }}</option>
            </select>
          </div>
          <p v-if="errorForm" class="error-formulario">{{ errorForm }}</p>
          <div style="display:flex;gap:8px">
            <button type="submit" :disabled="cargando">{{ tituloForm }}</button>
            <button type="button" class="btn-gris" @click="limpiar">Limpiar</button>
          </div>
        </form>
      </div>
      <div class="tarjeta">
        <p v-if="errorLista" class="error-formulario">{{ errorLista }}</p>
        <div class="tabla">
          <table>
            <thead><tr><th>Nombre</th><th>Profesional</th><th>Citas</th><th></th></tr></thead>
            <tbody>
              <tr v-if="servicios.length === 0"><td colspan="4" class="vacio">No hay servicios.</td></tr>
              <tr v-for="s in servicios" :key="s.id">
                <td>{{ s.nombre }}</td>
                <td>{{ nombrePro(s.profesional) }}</td>
                <td>{{ s.cantidadCitas }}</td>
                <td>
                  <button class="btn-chico" @click="editar(s.id)">Editar</button>
                  <button class="btn-rojo btn-chico" @click="eliminar(s.id)" :disabled="cargando">Borrar</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </MenuLateral>
  </div>
</template>
