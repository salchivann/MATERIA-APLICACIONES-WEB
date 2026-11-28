import { createRouter, createWebHashHistory } from 'vue-router'
import { sesionActual, inicioDe } from '../stores/db.js'

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', component: () => import('../views/LoginView.vue') },

  // Admin
  { path: '/admin/registros',     component: () => import('../views/admin/RegistrosView.vue'),     meta: { rol: 'admin' } },
  { path: '/admin/usuarios',      component: () => import('../views/admin/UsuariosView.vue'),      meta: { rol: 'admin' } },
  { path: '/admin/servicios',     component: () => import('../views/admin/ServiciosView.vue'),     meta: { rol: 'admin' } },
  { path: '/admin/becas',         component: () => import('../views/admin/BecasView.vue'),         meta: { rol: 'admin' } },
  { path: '/admin/mensajes',      component: () => import('../views/admin/MsgsView.vue'),          meta: { rol: 'admin' } },
  { path: '/admin/msgs',          redirect: '/admin/mensajes' },
  { path: '/admin/datos',         component: () => import('../views/admin/DatosView.vue'),         meta: { rol: 'admin' } },
  { path: '/admin/configuracion', component: () => import('../views/admin/ConfiguracionView.vue'), meta: { rol: 'admin' } },
  { path: '/admin/perfil',        component: () => import('../views/admin/PerfilView.vue'),        meta: { rol: 'admin' } },

  // Estudiante
  { path: '/estudiante/inicio',     component: () => import('../views/estudiante/InicioView.vue'),     meta: { rol: 'alumno' } },
  { path: '/estudiante/citas',      component: () => import('../views/estudiante/CitasView.vue'),      meta: { rol: 'alumno' } },
  { path: '/estudiante/agendar',    component: () => import('../views/estudiante/AgendarView.vue'),    meta: { rol: 'alumno' } },
  { path: '/estudiante/becas',      component: () => import('../views/estudiante/BecasView.vue'),      meta: { rol: 'alumno' } },
  { path: '/estudiante/nivelacion', component: () => import('../views/estudiante/NivelacionView.vue'), meta: { rol: 'alumno' } },
  { path: '/estudiante/mensajes',   component: () => import('../views/estudiante/MsgsView.vue'),       meta: { rol: 'alumno' } },
  { path: '/estudiante/msgs',       redirect: '/estudiante/mensajes' },
  { path: '/estudiante/perfil',     component: () => import('../views/estudiante/PerfilView.vue'),     meta: { rol: 'alumno' } },

  // Profesional
  { path: '/profesional/inicio',    component: () => import('../views/profesional/InicioView.vue'),    meta: { rol: 'profesional' } },
  { path: '/profesional/citas',     component: () => import('../views/profesional/CitasView.vue'),     meta: { rol: 'profesional' } },
  { path: '/profesional/pacientes', component: () => import('../views/profesional/PacientesView.vue'), meta: { rol: 'profesional' } },
  { path: '/profesional/mensajes',  component: () => import('../views/profesional/MsgsView.vue'),      meta: { rol: 'profesional' } },
  { path: '/profesional/msgs',      redirect: '/profesional/mensajes' },
  { path: '/profesional/perfil',    component: () => import('../views/profesional/PerfilView.vue'),    meta: { rol: 'profesional' } }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

router.beforeEach((to) => {
  const sesion = sesionActual()

  if (to.path === '/login') {
    if (sesion) return inicioDe(sesion.rol)
    return true
  }

  if (!sesion) return '/login'

  const rolRequerido = to.meta?.rol
  if (rolRequerido && sesion.rol !== rolRequerido) return inicioDe(sesion.rol)

  return true
})

export default router
