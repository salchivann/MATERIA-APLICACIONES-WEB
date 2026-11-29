<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { DB, sesionActual, buscarPro, buscarAlumno, guardar } from '../../stores/db.js'
import { CORREO } from '../../utils.js'
import { useAviso } from '../../composables/useAviso.js'
import MenuLateral from '../../components/MenuLateral.vue'

const router = useRouter()
const { aviso } = useAviso()
const sesion = sesionActual()
if (!sesion || sesion.rol !== 'admin') router.replace('/')

const editando = ref('')
const rol = ref('alumno')
const area = ref('')
const nombre = ref('')
const correo = ref('')
const usuario = ref('')
const clave = ref('')
const errores = reactive({ area: '', nombre: '', correo: '', usuario: '', clave: '' })

function limpiarErrores() {
  errores.area = ''
  errores.nombre = ''
  errores.correo = ''
  errores.usuario = ''
  errores.clave = ''
}

const filtroRol = ref('')
const filtroArea = ref('')
const buscar = ref('')

function rolCuenta(r) {
  return r === 'profesional' ? 'pro' : r
}

function cuentaDe(tipo, id) {
  return DB.cuentas.find(c => rolCuenta(c.rol) === rolCuenta(tipo) && c.perfil === id)
}

function asignarServicios(profesional) {
  const areas = (profesional.area || '').split(' / ')
  DB.servicios.forEach(s => {
    if (!areas.includes(s.nombre)) return
    s.profesional = profesional.id
    DB.citas.forEach(c => {
      if (c.servicio === s.id && c.estado === 'Pendiente') c.profesional = profesional.id
    })
  })
}

const areasDisponibles = computed(() => {
  const areas = DB.servicios.map(s => s.nombre)
  DB.profesionales.forEach(p => {
    ;(p.area || '').split(' / ').forEach(a => {
      if (a && !areas.includes(a)) areas.push(a)
    })
  })
  if (area.value && !areas.includes(area.value)) areas.push(area.value)
  return areas
})

const usuariosFiltrados = computed(() => {
  let lista = [
    { tipo: 'admin', id: 'admin', nombre: 'Admin', rol: 'Admin', area: '-', cedula: '-', correo: 'admin@dbanu.com', usuario: 'admin' },
    ...DB.profesionales.map(p => ({
      tipo: 'pro',
      id: p.id,
      nombre: p.nombre,
      rol: 'Profesional',
      area: p.area,
      cedula: '-',
      correo: p.correo,
      usuario: cuentaDe('pro', p.id)?.usuario || '-'
    })),
    ...DB.alumnos.map(a => ({
      tipo: 'alumno',
      id: a.id,
      nombre: a.nombre,
      rol: 'Alumno',
      area: '-',
      cedula: a.cedula,
      correo: a.correo,
      usuario: cuentaDe('alumno', a.id)?.usuario || '-'
    }))
  ]

  if (filtroRol.value) {
    lista = lista.filter(u => u.tipo === filtroRol.value)
  }
  if (filtroArea.value) {
    lista = lista.filter(u => u.tipo === 'pro' && (u.area || '').includes(filtroArea.value))
  }
  const texto = buscar.value.trim().toLowerCase()
  if (texto) {
    lista = lista.filter(u =>
      (u.nombre || '').toLowerCase().includes(texto) ||
      (u.cedula || '').toLowerCase().includes(texto)
    )
  }
  return lista
})

function limpiar() {
  editando.value = ''
  rol.value = 'alumno'
  area.value = ''
  nombre.value = ''
  correo.value = ''
  usuario.value = ''
  clave.value = ''
  limpiarErrores()
}

function editar(tipo, id) {
  const perfil = tipo === 'pro' ? buscarPro(id) : buscarAlumno(id)
  const cuenta = cuentaDe(tipo, id)
  editando.value = tipo + ':' + id
  limpiarErrores()
  rol.value = tipo
  area.value = perfil?.area || ''
  nombre.value = perfil?.nombre || ''
  correo.value = perfil?.correo || ''
  usuario.value = cuenta?.usuario || ''
  clave.value = cuenta?.clave || ''
  window.scrollTo(0, 0)
}

async function eliminar(tipo, id) {
  const perfil = tipo === 'pro' ? buscarPro(id) : buscarAlumno(id)
  if (!perfil) return
  if (!confirm('¿Borrar a ' + perfil.nombre + '?')) return

  if (tipo === 'pro') {
    DB.profesionales = DB.profesionales.filter(p => p.id !== id)
  } else if (tipo === 'alumno') {
    DB.alumnos = DB.alumnos.filter(a => a.id !== id)
  }
  DB.pacientes = DB.pacientes.filter(p => p.alumno !== id && p.profesional !== id)
  DB.cuentas = DB.cuentas.filter(c => !(rolCuenta(c.rol) === tipo && c.perfil === id))

  await guardar()
  aviso('Borrado', 'inf')
  if (editando.value === tipo + ':' + id) limpiar()
}

async function guardarForm() {
  limpiarErrores()
  let hayError = false

  if (rol.value === 'pro' && !area.value) {
    errores.area = 'Elige el área del profesional'
    hayError = true
  }
  if (nombre.value.trim().length < 4) {
    errores.nombre = 'Escribe nombre y apellido'
    hayError = true
  }
  if (!CORREO.test(correo.value.trim())) {
    errores.correo = 'Correo no válido'
    hayError = true
  }

  const textoUsuario = usuario.value.trim()
  const usuarioRepetido = DB.cuentas.some(c => {
    if (c.usuario !== textoUsuario) return false
    if (!editando.value) return true
    return (rolCuenta(c.rol) + ':' + c.perfil) !== editando.value
  })
  if (textoUsuario.length < 4) {
    errores.usuario = 'Usuario mínimo 4 letras'
    hayError = true
  } else if (usuarioRepetido) {
    errores.usuario = 'Ese usuario ya existe'
    hayError = true
  }

  if (clave.value.trim().length < 4) {
    errores.clave = 'Clave mínima 4 letras'
    hayError = true
  }

  if (hayError) return

  if (editando.value) {
    const [tipoViejo, idViejo] = editando.value.split(':')
    const perfil = tipoViejo === 'pro' ? buscarPro(idViejo) : buscarAlumno(idViejo)
    if (perfil) {
      perfil.nombre = nombre.value.trim()
      perfil.correo = correo.value.trim()
      if (tipoViejo === 'pro') {
        perfil.area = area.value
        asignarServicios(perfil)
      }
    }

    const cuenta = cuentaDe(tipoViejo, idViejo)
    if (cuenta) {
      cuenta.usuario = usuario.value.trim()
      cuenta.clave = clave.value.trim()
    } else {
      DB.cuentas.push({
        usuario: usuario.value.trim(),
        clave: clave.value.trim(),
        rol: tipoViejo,
        perfil: idViejo
      })
    }

    await guardar()
    aviso('Datos guardados', 'ok')
  } else {
    const tipo = rol.value
    const id = tipo === 'pro' ? 'p' + Date.now() : 'a' + Date.now()

    if (tipo === 'pro') {
      const nuevoPro = {
        id,
        nombre: nombre.value.trim(),
        area: area.value,
        correo: correo.value.trim(),
        estado: 'Activo'
      }
      DB.profesionales.push(nuevoPro)
      asignarServicios(nuevoPro)
    } else {
      DB.alumnos.push({
        id,
        nombre: nombre.value.trim(),
        cedula: '0000000000',
        carrera: 'Por registrar',
        semestre: '1er',
        correo: correo.value.trim(),
        telefono: ''
      })
    }

    DB.cuentas.push({
      usuario: usuario.value.trim(),
      clave: clave.value.trim(),
      rol: tipo,
      perfil: id
    })

    await guardar()
    aviso('Usuario agregado', 'ok')
  }

  limpiar()
}
</script>

<template>
  <div class="app">
    <MenuLateral rol="admin" pagina-activa="usuarios">
      <h1>Usuarios</h1>

      <div class="tarjeta">
        <h2>{{ editando ? 'Editar' : 'Agregar' }}</h2>
        <form @submit.prevent="guardarForm" novalidate>
          <div class="campo">
            <label>Rol</label>
            <select v-model="rol" :disabled="!!editando" @change="limpiarErrores">
              <option value="alumno">Alumno</option>
              <option value="pro">Profesional</option>
            </select>
          </div>
          <div v-if="rol === 'pro'" class="campo">
            <label>Área</label>
            <select v-model="area" @change="errores.area = ''">
              <option value="">Elige un área</option>
              <option v-for="a in areasDisponibles" :key="a" :value="a">{{ a }}</option>
            </select>
            <p style="color:var(--gris);font-size:.8rem;margin:6px 0 0">
              Los servicios de esta área quedarán a cargo del profesional.
            </p>
            <small v-if="errores.area">{{ errores.area }}</small>
          </div>
          <div class="campo">
            <label>Nombre</label>
            <input v-model="nombre" @input="errores.nombre = ''">
            <small v-if="errores.nombre">{{ errores.nombre }}</small>
          </div>
          <div class="campo">
            <label>Correo</label>
            <input v-model="correo" @input="errores.correo = ''">
            <small v-if="errores.correo">{{ errores.correo }}</small>
          </div>
          <div class="campo">
            <label>Usuario</label>
            <input v-model="usuario" @input="errores.usuario = ''">
            <small v-if="errores.usuario">{{ errores.usuario }}</small>
          </div>
          <div class="campo">
            <label>Clave</label>
            <input v-model="clave" @input="errores.clave = ''">
            <small v-if="errores.clave">{{ errores.clave }}</small>
          </div>
          <div style="display:flex;gap:6px">
            <button type="submit">Guardar</button>
            <button type="button" class="btn-gris" @click="limpiar">Limpiar</button>
          </div>
        </form>
      </div>

      <div class="tarjeta">
        <h2>Lista</h2>
        <div class="fila-campos">
          <div class="campo">
            <label>Rol</label>
            <select v-model="filtroRol">
              <option value="">Todos</option>
              <option value="alumno">Alumnos</option>
              <option value="pro">Profesionales</option>
              <option value="admin">Administrador</option>
            </select>
          </div>
          <div class="campo">
            <label>Área</label>
            <select v-model="filtroArea">
              <option value="">Todas</option>
              <option v-for="a in areasDisponibles" :key="a" :value="a">{{ a }}</option>
            </select>
          </div>
          <div class="campo">
            <label>Buscar</label>
            <input v-model="buscar" placeholder="Nombre o cédula">
          </div>
        </div>
        <div class="tabla">
          <table>
            <thead>
              <tr><th>Nombre</th><th>Rol</th><th>Área</th><th>Cédula</th><th>Correo</th><th>Usuario</th><th></th></tr>
            </thead>
            <tbody>
              <tr v-if="usuariosFiltrados.length === 0">
                <td colspan="7" class="vacio">No hay usuarios que coincidan.</td>
              </tr>
              <tr v-for="u in usuariosFiltrados" :key="u.tipo + ':' + u.id">
                <td>{{ u.nombre }}</td>
                <td>{{ u.rol }}</td>
                <td>{{ u.area }}</td>
                <td>{{ u.cedula }}</td>
                <td>{{ u.correo }}</td>
                <td>{{ u.usuario }}</td>
                <td v-if="u.tipo === 'admin'">
                  <span class="estado e-ok">Base</span>
                </td>
                <td v-else>
                  <button type="button" class="btn-chico" @click="editar(u.tipo, u.id)">Editar</button>
                  <button type="button" class="btn-rojo btn-chico" @click="eliminar(u.tipo, u.id)">Borrar</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </MenuLateral>
  </div>
</template>