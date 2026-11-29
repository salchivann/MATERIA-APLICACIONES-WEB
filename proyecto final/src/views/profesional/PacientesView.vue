<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { DB, sesionActual, sesionReactiva, buscarAlumno, crearAlumno, crearPaciente, fechaBonita } from '../../stores/db.js'
import { CORREO } from '../../utils.js'
import { useAviso } from '../../composables/useAviso.js'
import MenuLateral from '../../components/MenuLateral.vue'

const router = useRouter()
const { aviso } = useAviso()
const sesion = sesionActual()
if (!sesion || sesion.rol !== 'profesional') router.replace('/')

const yo = sesionReactiva.linkedId

const buscarTexto = ref('')
const nombre = ref('')
const cedula = ref('')
const carrera = ref('')
const semestre = ref('1er')
const correo = ref('')
const telefono = ref('')
const cargando = ref(false)
const errores = reactive({ nombre: '', cedula: '', correo: '', telefono: '' })

function limpiarErrores() {
  errores.nombre = ''
  errores.cedula = ''
  errores.correo = ''
  errores.telefono = ''
}

const pacientesList = computed(() => {
  const misCitas = DB.citas.filter(c => c.profesional === yo)
  const ids = []
  misCitas.forEach(c => { if (!ids.includes(c.alumno)) ids.push(c.alumno) })
  DB.pacientes.forEach(p => { if (p.profesional === yo && !ids.includes(p.alumno)) ids.push(p.alumno) })

  let lista = ids.map(id => {
    const alumno = buscarAlumno(id)
    if (!alumno) return null
    const citasAlumno = misCitas.filter(c => c.alumno === id)
    const atendidas = citasAlumno.filter(c => c.estado === 'Atendida')
    const ultima = atendidas.slice().sort((a, b) => b.fecha.localeCompare(a.fecha))[0]
    return { alumno, total: citasAlumno.length, ultima: ultima ? fechaBonita(ultima.fecha) : 'Sin atencion' }
  }).filter(Boolean)

  const texto = buscarTexto.value.trim().toLowerCase()
  if (texto) {
    lista = lista.filter(item =>
      (item.alumno.nombre || '').toLowerCase().includes(texto) ||
      (item.alumno.cedula || '').toLowerCase().includes(texto)
    )
  }

  return lista.sort((a, b) => a.alumno.nombre.localeCompare(b.alumno.nombre))
})

async function agregarPaciente() {
  limpiarErrores()
  const textoNombre = nombre.value.trim()
  const textoCedula = cedula.value.trim()
  const textoCorreo = correo.value.trim()
  const textoTel = telefono.value.trim()
  let hayError = false

  if (textoNombre.length < 4) {
    errores.nombre = 'Escribe nombre y apellido'
    hayError = true
  }
  if (textoCedula !== '' && DB.alumnos.some(a => a.cedula === textoCedula)) {
    errores.cedula = 'Esa cédula ya está registrada'
    hayError = true
  }
  if (!CORREO.test(textoCorreo)) {
    errores.correo = 'Correo no válido'
    hayError = true
  } else if (DB.alumnos.some(a => a.correo?.toLowerCase() === textoCorreo.toLowerCase())) {
    errores.correo = 'Ese correo ya está registrado'
    hayError = true
  }
  if (textoTel !== '') {
    const soloNumeros = textoTel.replace(/\D/g, '')
    if (soloNumeros.length < 7 || soloNumeros.length > 15) {
      errores.telefono = 'Teléfono no válido'
      hayError = true
    }
  }
  if (hayError) return

  cargando.value = true
  try {
    const alumno = await crearAlumno({
      nombre: textoNombre,
      cedula: textoCedula || '0000000000',
      carrera: carrera.value.trim() || 'Por registrar',
      semestre: semestre.value,
      correo: textoCorreo,
      telefono: textoTel
    })
    await crearPaciente(yo, alumno.id)
    nombre.value = ''; cedula.value = ''; carrera.value = ''; correo.value = ''; telefono.value = ''
    limpiarErrores()
    aviso('Paciente agregado', 'ok')
  } catch (e) {
    aviso('Error: ' + e.message, 'err')
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <div class="app">
    <MenuLateral rol="profesional" pagina-activa="pacientes">
      <h1>Pacientes</h1>

      <div class="tarjeta">
        <h2>Agregar paciente</h2>
        <form @submit.prevent="agregarPaciente" novalidate>
          <div class="fila-campos">
            <div class="campo">
              <label>Nombre completo</label>
              <input v-model="nombre" @input="errores.nombre = ''">
              <small v-if="errores.nombre">{{ errores.nombre }}</small>
            </div>
            <div class="campo">
              <label>Cedula</label>
              <input v-model="cedula" @input="errores.cedula = ''">
              <small v-if="errores.cedula">{{ errores.cedula }}</small>
            </div>
          </div>
          <div class="fila-campos">
            <div class="campo"><label>Carrera</label><input v-model="carrera"></div>
            <div class="campo">
              <label>Semestre</label>
              <select v-model="semestre">
                <option v-for="s in ['1er','2do','3ro','4to','5to','6to','7mo','8vo','9no','10mo']" :key="s" :value="s">{{ s }}</option>
              </select>
            </div>
          </div>
          <div class="fila-campos">
            <div class="campo">
              <label>Correo</label>
              <input v-model="correo" type="email" @input="errores.correo = ''">
              <small v-if="errores.correo">{{ errores.correo }}</small>
            </div>
            <div class="campo">
              <label>Telefono</label>
              <input v-model="telefono" @input="errores.telefono = ''">
              <small v-if="errores.telefono">{{ errores.telefono }}</small>
            </div>
          </div>
          <button type="submit" :disabled="cargando">{{ cargando ? 'Guardando...' : 'Agregar' }}</button>
        </form>
      </div>

      <div class="tarjeta">
        <h2>Lista de pacientes</h2>
        <div class="campo filtros">
          <input v-model="buscarTexto" placeholder="Buscar por nombre o cedula">
        </div>
        <div class="tabla">
          <table>
            <thead><tr><th>Nombre</th><th>Cedula</th><th>Carrera</th><th>Correo</th><th>Telefono</th><th>Citas</th><th>Ultima atencion</th></tr></thead>
            <tbody>
              <tr v-if="pacientesList.length === 0"><td colspan="7" class="vacio">{{ buscarTexto ? 'No hay pacientes que coincidan.' : 'Aun no tienes pacientes.' }}</td></tr>
              <tr v-for="item in pacientesList" :key="item.alumno.id">
                <td>{{ item.alumno.nombre }}</td>
                <td>{{ item.alumno.cedula }}</td>
                <td>{{ item.alumno.carrera }}</td>
                <td>{{ item.alumno.correo }}</td>
                <td>{{ item.alumno.telefono }}</td>
                <td>{{ item.total }}</td>
                <td>{{ item.ultima }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </MenuLateral>
  </div>
</template>

