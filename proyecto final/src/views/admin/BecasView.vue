<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { DB, sesionActual, nombreAlumno, nombreBeca, fechaBonita, actualizarPostulacion, guardar } from '../../stores/db.js'
import { useAviso } from '../../composables/useAviso.js'
import MenuLateral from '../../components/MenuLateral.vue'

const router = useRouter()
const { aviso } = useAviso()
const sesion = sesionActual()
if (!sesion || sesion.rol !== 'admin') router.replace('/')

const editando = ref('')
const nombre = ref('')
const cobertura = ref('')
const cupos = ref('')
const estado = ref('Abierta')
const errores = reactive({ nombre: '', cobertura: '', cupos: '' })

function limpiarErrores() {
  errores.nombre = ''
  errores.cobertura = ''
  errores.cupos = ''
}

function limpiar() {
  editando.value = ''
  nombre.value = ''
  cobertura.value = ''
  cupos.value = ''
  estado.value = 'Abierta'
  limpiarErrores()
}

function editarBeca(beca) {
  editando.value = beca.id
  nombre.value = beca.nombre
  cobertura.value = beca.cobertura
  cupos.value = String(beca.cupos)
  estado.value = beca.estado
  limpiarErrores()
  window.scrollTo(0, 0)
}

async function eliminarBeca(beca) {
  if (DB.postulaciones.some(p => p.beca === beca.id)) {
    aviso('No se puede borrar: tiene postulaciones', 'err')
    return
  }
  if (!confirm('¿Borrar la beca ' + beca.nombre + '?')) return
  DB.becas = DB.becas.filter(b => b.id !== beca.id)
  await guardar()
  aviso('Beca borrada', 'inf')
  if (editando.value === beca.id) limpiar()
}

async function guardarBeca() {
  limpiarErrores()
  const textoNombre = nombre.value.trim()
  const textoCobertura = cobertura.value.trim()
  const numeroCupos = parseInt(cupos.value, 10)
  let hayError = false

  const repetida = DB.becas.some(b =>
    b.nombre.toLowerCase() === textoNombre.toLowerCase() && b.id !== editando.value
  )

  if (textoNombre.length < 3) {
    errores.nombre = 'Escribe el nombre de la beca'
    hayError = true
  } else if (repetida) {
    errores.nombre = 'Ya existe una beca con ese nombre'
    hayError = true
  }

  if (textoCobertura.length < 3) {
    errores.cobertura = 'Escribe la cobertura (ej: 100% matrícula)'
    hayError = true
  }

  if (isNaN(numeroCupos) || numeroCupos < 1) {
    errores.cupos = 'Ingresa un número de cupos válido (mínimo 1)'
    hayError = true
  }

  if (hayError) return

  if (editando.value) {
    const beca = DB.becas.find(b => b.id === editando.value)
    if (beca) {
      beca.nombre = textoNombre
      beca.cobertura = textoCobertura
      beca.cupos = numeroCupos
      beca.estado = estado.value
    }
    await guardar()
    aviso('Beca actualizada', 'ok')
  } else {
    DB.becas.push({
      id: 'b' + Date.now(),
      nombre: textoNombre,
      cobertura: textoCobertura,
      cupos: numeroCupos,
      estado: estado.value
    })
    await guardar()
    aviso('Beca creada', 'ok')
  }

  limpiar()
}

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
        <h2>{{ editando ? 'Editar beca' : 'Agregar beca' }}</h2>
        <form @submit.prevent="guardarBeca" novalidate>
          <div class="fila-campos">
            <div class="campo">
              <label>Nombre de la beca</label>
              <input v-model="nombre" placeholder="Ej: Beca Académica" @input="errores.nombre = ''">
              <small v-if="errores.nombre">{{ errores.nombre }}</small>
            </div>
            <div class="campo">
              <label>Cobertura</label>
              <input v-model="cobertura" placeholder="Ej: 100% matrícula" @input="errores.cobertura = ''">
              <small v-if="errores.cobertura">{{ errores.cobertura }}</small>
            </div>
            <div class="campo">
              <label>Cupos</label>
              <input v-model="cupos" type="number" min="1" placeholder="Ej: 10" @input="errores.cupos = ''">
              <small v-if="errores.cupos">{{ errores.cupos }}</small>
            </div>
            <div class="campo">
              <label>Estado</label>
              <select v-model="estado">
                <option value="Abierta">Abierta</option>
                <option value="Cerrada">Cerrada</option>
              </select>
            </div>
          </div>
          <div style="display:flex;gap:6px">
            <button type="submit">Guardar</button>
            <button type="button" class="btn-gris" @click="limpiar">Limpiar</button>
          </div>
        </form>
      </div>
      <div class="tarjeta">
        <h2>Becas</h2>
        <div class="tabla">
          <table>
            <thead><tr><th>Nombre</th><th>Cobertura</th><th>Cupos</th><th>Estado</th><th>Postulaciones</th><th></th></tr></thead>
            <tbody>
              <tr v-if="DB.becas.length === 0"><td colspan="6" class="vacio">No hay becas registradas.</td></tr>
              <tr v-for="beca in DB.becas" :key="beca.id">
                <td>{{ beca.nombre }}</td>
                <td>{{ beca.cobertura }}</td>
                <td>{{ beca.cupos }}</td>
                <td><span :class="['estado', beca.estado === 'Abierta' ? 'e-ok' : 'e-no']">{{ beca.estado }}</span></td>
                <td>{{ DB.postulaciones.filter(p => p.beca === beca.id).length }}</td>
                <td>
                  <button type="button" class="btn-chico" @click="editarBeca(beca)">Editar</button>
                  <button type="button" class="btn-rojo btn-chico" @click="eliminarBeca(beca)">Borrar</button>
                </td>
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