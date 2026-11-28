<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { DB, sesionActual, sesionReactiva, buscarAlumno, crearAlumno, crearPaciente, fechaBonita } from '../../stores/db.js'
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
  if (nombre.value.trim().length < 4) { aviso('Escribe nombre y apellido', 'err'); return }
  if (!correo.value.includes('@')) { aviso('Correo no valido', 'err'); return }
  if (DB.alumnos.some(a => a.correo?.toLowerCase() === correo.value.toLowerCase())) {
    aviso('Ese correo ya esta registrado', 'err'); return
  }
  if (cedula.value !== '' && DB.alumnos.some(a => a.cedula === cedula.value)) {
    aviso('Esa cedula ya esta registrada', 'err'); return
  }
  cargando.value = true
  try {
    const alumno = await crearAlumno({
      nombre: nombre.value.trim(),
      cedula: cedula.value || '0000000000',
      carrera: carrera.value.trim() || 'Por registrar',
      semestre: semestre.value,
      correo: correo.value.trim(),
      telefono: telefono.value.trim()
    })
    await crearPaciente(yo, alumno.id)
    nombre.value = ''; cedula.value = ''; carrera.value = ''; correo.value = ''; telefono.value = ''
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
        <form @submit.prevent="agregarPaciente">
          <div class="fila-campos">
            <div class="campo"><label>Nombre completo</label><input v-model="nombre"></div>
            <div class="campo"><label>Cedula</label><input v-model="cedula"></div>
          </div>
          <div class="fila-campos">
            <div class="campo"><label>Carrera</label><input v-model="carrera"></div>
            <div class="campo">
              <label>Semestre</label>
              <select v-model="semestre">
                <option v-for="s in ['1er','2do','3ro','4to','5to','6to','7mo','8vo']" :key="s" :value="s">{{ s }}</option>
              </select>
            </div>
          </div>
          <div class="fila-campos">
            <div class="campo"><label>Correo</label><input v-model="correo" type="email"></div>
            <div class="campo"><label>Telefono</label><input v-model="telefono"></div>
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


