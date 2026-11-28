import { defineStore } from 'pinia'
import { reactive, ref } from 'vue'
import { db } from '../firebase'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { fechaHoy, fechaMas, fechaBonita, estadoClase, iniciales, fechaTexto } from '../utils'

export { fechaHoy, fechaMas, fechaBonita, estadoClase, iniciales, fechaTexto }

const COLECCION = 'dbanu'
const DOC_DATOS = 'datos'
const VERSION_DATOS = 2
const CACHE_KEY = 'dbanu_cache'
const SESION_KEY = 'dbanu_sesion_simple'

const SERVICIOS_BASE = [
  { id: 'med',      nombre: 'Medicina General',  profesional: 'marta' },
  { id: 'fisio',    nombre: 'Fisioterapia',       profesional: 'luis'  },
  { id: 'nutri',    nombre: 'Nutrición',          profesional: 'marta' },
  { id: 'psico',    nombre: 'Psicología',         profesional: 'andrea'},
  { id: 'tsocial',  nombre: 'Trabajo Social',     profesional: 'luis'  },
  { id: 'cdi',      nombre: 'CDI Infantil',       profesional: 'marta' },
  { id: 'becasayu', nombre: 'Becas y ayudas',     profesional: 'luis'  },
  { id: 'gim',      nombre: 'Gimnasio',           profesional: 'jorge' }
]

const PROFESIONALES_BASE = [
  { id: 'andrea', nombre: 'Lic. Andrea Paz',    area: 'Psicología', correo: 'andrea@uleam.edu.ec', estado: 'Activo' },
  { id: 'luis',   nombre: 'Lic. Luis Mero',     area: 'Trabajo Social / Fisioterapia / Becas y ayudas', correo: 'luis@uleam.edu.ec', estado: 'Activo' },
  { id: 'marta',  nombre: 'Dra. Marta Cedeño',  area: 'Medicina General / Nutrición / CDI Infantil', correo: 'marta@uleam.edu.ec', estado: 'Activo' },
  { id: 'jorge',  nombre: 'Lic. Jorge Bravo',   area: 'Gimnasio', correo: 'jorge@uleam.edu.ec', estado: 'Activo' }
]

function datosIniciales() {
  return {
    version: VERSION_DATOS,
    servicios: JSON.parse(JSON.stringify(SERVICIOS_BASE)),
    profesionales: JSON.parse(JSON.stringify(PROFESIONALES_BASE)),
    alumnos: [
      { id: 'camila', nombre: 'Camila Vega Ramírez', cedula: '4455667788', carrera: 'Arquitectura', semestre: '2do', correo: 'camila@uleam.edu.ec', telefono: '0991112233' },
      { id: 'diego',  nombre: 'Diego Loor Bravo',    cedula: '1122334455', carrera: 'Software',       semestre: '4to', correo: 'diego@uleam.edu.ec',  telefono: '0984445566' }
    ],
    cuentas: [
      { usuario: 'estudiante',  correo: 'estudiante@dbanu.com',  clave: 'estudiante123',  rol: 'alumno',      perfil: 'camila' },
      { usuario: 'profesional', correo: 'profesional@dbanu.com', clave: 'profesional123', rol: 'profesional', perfil: 'andrea' },
      { usuario: 'admin',       correo: 'admin@dbanu.com',       clave: 'admin123',       rol: 'admin',       perfil: 'admin'  }
    ],
    becas: [
      { id: 'b1', nombre: 'Beca Excelencia',     cobertura: '100% matrícula', cupos: 5,  estado: 'Abierta' },
      { id: 'b2', nombre: 'Beca Socioeconómica', cobertura: '80% matrícula',  cupos: 12, estado: 'Abierta' },
      { id: 'b3', nombre: 'Beca Deportiva',      cobertura: '60% matrícula',  cupos: 8,  estado: 'Cerrada' }
    ],
    citas: [
      { id: 1, alumno: 'camila', servicio: 'psico',   profesional: 'andrea', fecha: fechaMas(0),  hora: '09:30', motivo: 'Estrés por exámenes',  estado: 'Pendiente', nota: '' },
      { id: 2, alumno: 'camila', servicio: 'med',     profesional: 'marta',  fecha: fechaMas(-3), hora: '10:15', motivo: 'Dolor de garganta',    estado: 'Atendida',  nota: 'Reposo por 3 días' },
      { id: 3, alumno: 'diego',  servicio: 'tsocial', profesional: 'luis',   fecha: fechaMas(1),  hora: '11:00', motivo: 'Ayuda económica',      estado: 'Pendiente', nota: '' },
      { id: 4, alumno: 'diego',  servicio: 'psico',   profesional: 'andrea', fecha: fechaMas(-1), hora: '15:30', motivo: 'Ansiedad',             estado: 'Cancelada', nota: '' }
    ],
    mensajes: [
      { id: 1, de: 'pro',    alumno: 'camila', profesional: 'andrea', asunto: 'Bienvenida',     texto: 'Hola, te acompaño durante el semestre.', fecha: fechaMas(-6), leido: true  },
      { id: 2, de: 'alumno', alumno: 'camila', profesional: 'andrea', asunto: 'Consulta',       texto: '¿Puedo cambiar la hora?',                fecha: fechaMas(-2), leido: true  },
      { id: 3, de: 'pro',    alumno: 'camila', profesional: 'andrea', asunto: 'Re: Consulta',   texto: 'Claro, dime qué hora te sirve.',          fecha: fechaMas(-1), leido: false },
      { id: 4, de: 'pro',    alumno: 'camila', profesional: 'marta',  asunto: 'Resultados',     texto: 'Tus exámenes salieron bien.',             fecha: fechaMas(-3), leido: false },
      { id: 5, de: 'pro',    alumno: 'diego',  profesional: 'luis',   asunto: 'Documentos',     texto: 'Trae tu cédula y tus notas.',             fecha: fechaMas(-4), leido: false },
      { id: 6, de: 'alumno', alumno: 'diego',  profesional: 'luis',   asunto: 'Re: Documentos', texto: 'Los llevo mañana.',                       fecha: fechaMas(-2), leido: true  }
    ],
    avisos: [
      { id: 1, de: 'Sistema',    asunto: 'Nueva postulación',    texto: 'Camila postuló a una beca.',     fecha: fechaMas(-5), leido: false },
      { id: 2, de: 'Dra. Marta', asunto: 'Solicitud de horario', texto: 'Necesito más horas los martes.', fecha: fechaMas(-3), leido: false },
      { id: 3, de: 'Sistema',    asunto: 'Reporte mensual',      texto: 'El reporte ya está disponible.', fecha: fechaMas(0),  leido: true  }
    ],
    postulaciones: [
      { id: 1, alumno: 'camila', beca: 'b2', motivo: 'Ingresos familiares limitados', estado: 'En proceso', fecha: fechaMas(-5) }
    ],
    nivelacion: [
      { id: 1, alumno: 'camila', periodo: '2025-2', materia: 'Matemáticas', notaFinal: 9.2 },
      { id: 2, alumno: 'camila', periodo: '2025-2', materia: 'Física',       notaFinal: 8.8 },
      { id: 3, alumno: 'camila', periodo: '2025-2', materia: 'Lenguaje',     notaFinal: 9.5 },
      { id: 4, alumno: 'diego',  periodo: '2025-2', materia: 'Matemáticas', notaFinal: 9.0 },
      { id: 5, alumno: 'diego',  periodo: '2025-2', materia: 'Química',      notaFinal: 8.7 },
      { id: 6, alumno: 'diego',  periodo: '2025-2', materia: 'Inglés',       notaFinal: 9.3 }
    ],
    pacientes: [],
    areas_asignadas: true,
    config: {}
  }
}

export const DB = reactive(datosIniciales())

function aplicarDatos(fuente) {
  if (!fuente) return
  const base = datosIniciales()
  DB.version = fuente.version || VERSION_DATOS
  DB.servicios = fuente.servicios || base.servicios
  DB.profesionales = fuente.profesionales || base.profesionales
  DB.alumnos = fuente.alumnos || base.alumnos
  DB.cuentas = fuente.cuentas || base.cuentas
  DB.becas = fuente.becas || base.becas
  DB.citas = fuente.citas || base.citas
  DB.mensajes = fuente.mensajes || base.mensajes
  DB.avisos = fuente.avisos || base.avisos
  DB.postulaciones = fuente.postulaciones || base.postulaciones
  DB.nivelacion = fuente.nivelacion || base.nivelacion
  DB.pacientes = fuente.pacientes || []
  DB.config = fuente.config || {}
}

export async function guardar() {
  const plano = JSON.parse(JSON.stringify(DB))
  localStorage.setItem(CACHE_KEY, JSON.stringify(plano))
  try {
    await setDoc(doc(db, COLECCION, DOC_DATOS), plano)
  } catch (e) {
    console.error('Error al guardar en Firestore:', e)
  }
}

function normalizarRol(rol) {
  if (rol === 'pro') return 'profesional'
  return rol
}

function leerSesionGuardada() {
  try {
    const raw = JSON.parse(localStorage.getItem(SESION_KEY))
    if (!raw) return null
    return {
      usuario: raw.usuario,
      rol: normalizarRol(raw.rol),
      linkedId: raw.linkedId || raw.perfil || '',
      perfil: raw.perfil || raw.linkedId || ''
    }
  } catch {
    return null
  }
}

export const sesionReactiva = reactive({
  usuario: '',
  rol: '',
  linkedId: '',
  perfil: ''
})

function sincronizarSesionReactiva(s) {
  sesionReactiva.usuario = s ? s.usuario : ''
  sesionReactiva.rol = s ? s.rol : ''
  sesionReactiva.linkedId = s ? s.linkedId : ''
  sesionReactiva.perfil = s ? s.perfil : ''
}

sincronizarSesionReactiva(leerSesionGuardada())

export function sesionActual() {
  if (!sesionReactiva.rol) {
    const s = leerSesionGuardada()
    if (s) sincronizarSesionReactiva(s)
  }
  return sesionReactiva.rol ? { ...sesionReactiva } : null
}

export function inicioDe(rol) {
  const r = normalizarRol(rol)
  if (r === 'alumno') return '/estudiante/inicio'
  if (r === 'profesional') return '/profesional/inicio'
  return '/admin/registros'
}

export async function entrar(correoOUsuario, clave) {
  const identificador = String(correoOUsuario || '').trim().toLowerCase()
  const pass = String(clave || '')
  const cuenta = DB.cuentas.find(c => {
    const u = (c.usuario || '').toLowerCase()
    const cor = (c.correo || `${u}@dbanu.com`).toLowerCase()
    return (u === identificador || cor === identificador) && c.clave === pass
  })
  if (!cuenta) throw new Error('Credenciales incorrectas')

  const rol = normalizarRol(cuenta.rol)
  const sesion = {
    usuario: cuenta.usuario,
    rol,
    linkedId: cuenta.perfil,
    perfil: cuenta.perfil
  }
  localStorage.setItem(SESION_KEY, JSON.stringify(sesion))
  sincronizarSesionReactiva(sesion)
  return sesion
}

export async function salir() {
  localStorage.removeItem(SESION_KEY)
  sincronizarSesionReactiva(null)
}

export const MENUS = {
  admin: [
    { texto: 'Registros',     ruta: '/admin/registros' },
    { texto: 'Usuarios',      ruta: '/admin/usuarios' },
    { texto: 'Servicios',     ruta: '/admin/servicios' },
    { texto: 'Becas',         ruta: '/admin/becas' },
    { texto: 'Mensajes',      ruta: '/admin/mensajes' },
    { texto: 'Datos',         ruta: '/admin/datos' },
    { texto: 'Configuración', ruta: '/admin/configuracion' },
    { texto: 'Perfil',        ruta: '/admin/perfil' }
  ],
  alumno: [
    { texto: 'Inicio',     ruta: '/estudiante/inicio' },
    { texto: 'Mis Citas',  ruta: '/estudiante/citas' },
    { texto: 'Agendar',    ruta: '/estudiante/agendar' },
    { texto: 'Becas',      ruta: '/estudiante/becas' },
    { texto: 'Nivelación', ruta: '/estudiante/nivelacion' },
    { texto: 'Mensajes',   ruta: '/estudiante/mensajes' },
    { texto: 'Perfil',     ruta: '/estudiante/perfil' }
  ],
  profesional: [
    { texto: 'Inicio',    ruta: '/profesional/inicio' },
    { texto: 'Citas',     ruta: '/profesional/citas' },
    { texto: 'Pacientes', ruta: '/profesional/pacientes' },
    { texto: 'Mensajes',  ruta: '/profesional/mensajes' },
    { texto: 'Perfil',    ruta: '/profesional/perfil' }
  ]
}

export const NOMBRE_ROL = {
  admin: 'Administrador',
  alumno: 'Estudiante',
  profesional: 'Profesional',
  pro: 'Profesional'
}

export function buscarServicio(id) { return DB.servicios.find(s => s.id === id) }
export function buscarPro(id)      { return DB.profesionales.find(p => p.id === id) }
export function buscarAlumno(id)   { return DB.alumnos.find(a => a.id === id) }
export function buscarBeca(id)     { return DB.becas.find(b => b.id === id) }

export function nombreServicio(id) { return buscarServicio(id)?.nombre ?? '-' }
export function nombrePro(id)      { return buscarPro(id)?.nombre ?? '-' }
export function nombreAlumno(id)   { return buscarAlumno(id)?.nombre ?? '-' }
export function nombreBeca(id)     { return buscarBeca(id)?.nombre ?? '-' }

export function nombreSesion() {
  const s = sesionActual()
  if (!s) return ''
  if (s.rol === 'admin') return 'Administrador'
  if (s.rol === 'alumno') return nombreAlumno(s.linkedId)
  return nombrePro(s.linkedId)
}

export function mensajesSinLeer(rol, linkedId) {
  const r = normalizarRol(rol)
  if (!r) return 0
  if (r === 'admin') return DB.avisos.filter(a => !a.leido).length
  return DB.mensajes.filter(m => {
    if (m.leido) return false
    if (r === 'alumno') return m.alumno === linkedId && m.de === 'pro'
    return m.profesional === linkedId && m.de === 'alumno'
  }).length
}

function nuevoId(lista) {
  return lista.reduce((max, x) => (Number(x.id) > max ? Number(x.id) : max), 0) + 1
}

export async function crearCita(cita) {
  const item = { id: nuevoId(DB.citas), ...cita }
  DB.citas.push(item)
  await guardar()
  return item
}

export async function actualizarCita(id, patch) {
  const c = DB.citas.find(x => x.id === id)
  if (c) Object.assign(c, patch)
  await guardar()
}

export async function crearPostulacion(post) {
  const item = { id: nuevoId(DB.postulaciones), ...post }
  DB.postulaciones.push(item)
  await guardar()
  return item
}

export async function actualizarPostulacion(id, patch) {
  const p = DB.postulaciones.find(x => x.id === id)
  if (p) Object.assign(p, patch)
  await guardar()
}

export async function crearMensaje(msg) {
  const item = { id: nuevoId(DB.mensajes), ...msg }
  DB.mensajes.push(item)
  await guardar()
  return item
}

export async function marcarMensajesLeidos({ alumno, profesional, de }) {
  let cambio = false
  DB.mensajes.forEach(m => {
    if (m.alumno === alumno && m.profesional === profesional && m.de === de && !m.leido) {
      m.leido = true
      cambio = true
    }
  })
  if (cambio) await guardar()
}

export async function marcarAvisoLeido(id) {
  const a = DB.avisos.find(x => x.id === id)
  if (a && !a.leido) {
    a.leido = true
    await guardar()
  }
}

export async function crearAlumno(datos) {
  const id = 'al_' + Date.now()
  const item = { id, ...datos }
  DB.alumnos.push(item)
  await guardar()
  return item
}

export async function actualizarAlumno(id, patch) {
  const a = buscarAlumno(id)
  if (a) Object.assign(a, patch)
  await guardar()
}

export async function eliminarAlumno(id) {
  DB.alumnos = DB.alumnos.filter(a => a.id !== id)
  await guardar()
}

export async function actualizarProfesional(id, patch) {
  const p = buscarPro(id)
  if (p) Object.assign(p, patch)
  await guardar()
}

export async function eliminarProfesional(id) {
  DB.profesionales = DB.profesionales.filter(p => p.id !== id)
  await guardar()
}

export async function crearPaciente(profesional, alumno) {
  const existe = DB.pacientes.some(p => p.profesional === profesional && p.alumno === alumno)
  if (!existe) {
    DB.pacientes.push({ id: nuevoId(DB.pacientes), profesional, alumno, fecha: fechaHoy() })
    await guardar()
  }
}

export async function crearServicio(datos) {
  const id = 'srv_' + Date.now()
  const item = { id, ...datos }
  DB.servicios.push(item)
  await guardar()
  return item
}

export async function actualizarServicio(id, patch) {
  const s = buscarServicio(id)
  if (s) Object.assign(s, patch)
  await guardar()
}

export async function eliminarServicio(id) {
  DB.servicios = DB.servicios.filter(s => s.id !== id)
  await guardar()
}

export async function reiniciarDatos() {
  aplicarDatos(datosIniciales())
  await guardar()
}

export async function restaurarDatos(datos) {
  aplicarDatos(datos)
  await guardar()
}

export const useDB = defineStore('db', () => {
  const listo = ref(false)

  async function cargar() {
    const cacheRaw = localStorage.getItem(CACHE_KEY)
    if (cacheRaw) {
      try {
        aplicarDatos(JSON.parse(cacheRaw))
        listo.value = true
        _sincronizar()
        return
      } catch {
        // continuar con Firestore
      }
    }
    await _sincronizar()
    listo.value = true
  }

  async function _sincronizar() {
    try {
      const snap = await getDoc(doc(db, COLECCION, DOC_DATOS))
      if (snap.exists()) {
        aplicarDatos(snap.data())
        localStorage.setItem(CACHE_KEY, JSON.stringify(JSON.parse(JSON.stringify(DB))))
      } else {
        await guardar()
      }
    } catch (e) {
      console.error('Error Firestore:', e)
    }
  }

  return { listo, cargar, guardar }
})
