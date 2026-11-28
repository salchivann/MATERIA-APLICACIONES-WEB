<script setup>
import { ref, computed } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import {
  sesionActual, salir, nombreSesion, mensajesSinLeer,
  iniciales, MENUS, NOMBRE_ROL, fechaTexto, sesionReactiva
} from '../stores/db.js'
import { useAviso } from '../composables/useAviso.js'

const props = defineProps({
  rol: { type: String, required: true },
  paginaActiva: { type: String, default: '' }
})

const router = useRouter()
const { aviso } = useAviso()
const colapsado = ref(false)

const nombre = computed(() => nombreSesion())
const sinLeer = computed(() => mensajesSinLeer(sesionReactiva.rol, sesionReactiva.linkedId))
const enlaces = computed(() => MENUS[props.rol] || [])
const inicialesTop = computed(() => iniciales(nombre.value))
const rolNombre = computed(() => NOMBRE_ROL[props.rol] || props.rol)
const fechaHoyTexto = computed(() => fechaTexto(new Date().toISOString().split('T')[0]))

const msgsHref = computed(() => {
  if (props.rol === 'alumno') return '/estudiante/mensajes'
  if (props.rol === 'profesional') return '/profesional/mensajes'
  return '/admin/mensajes'
})

function esActivo(enlace) {
  return router.currentRoute.value.path === enlace.ruta
}

async function cerrarSesion() {
  await salir()
  router.push('/login')
}

function ayuda() {
  aviso('Elige una opcion del menu para continuar', 'inf')
}
</script>

<template>
  <aside :class="['menu', { 'menu-colapsado': colapsado }]">
    <div class="menu-marca">
      <div class="menu-logo">
        <img src="/img/logo.png" alt="logo">
      </div>
      <h2>DBANU</h2>
    </div>

    <nav class="menu-links">
      <RouterLink
        v-for="enlace in enlaces"
        :key="enlace.ruta"
        :to="enlace.ruta"
        :class="{ activo: esActivo(enlace) }"
      >
        <span>{{ enlace.texto }}</span>
        <span v-if="enlace.texto === 'Mensajes' && sinLeer > 0" class="menu-badge">{{ sinLeer }}</span>
      </RouterLink>
    </nav>

    <div class="menu-bot">
      <button @click="ayuda">Ayuda</button>
      <button @click="cerrarSesion">Salir</button>
    </div>

    <span class="menu-flecha" @click="colapsado = !colapsado" :title="colapsado ? 'Expandir menú' : 'Contraer menú'">‹</span>
  </aside>

  <div class="contenido">
    <header class="topbar">
      <div class="topbar-titulo">
        <h2>{{ fechaHoyTexto }}</h2>
        <p>Resumen del dia</p>
      </div>
      <div class="buscador">
        <svg class="icono-buscar" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
          <circle cx="11" cy="11" r="7"></circle>
          <path d="m20 20-4-4"></path>
        </svg>
        <input placeholder="Buscar">
      </div>
      <div class="topbar-user">
        <RouterLink :to="msgsHref" class="campana" title="Mensajes">
          <svg class="icono-campana" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"></path>
            <path d="M10 21h4"></path>
          </svg>
          <b v-if="sinLeer > 0" class="campana-badge">{{ sinLeer }}</b>
        </RouterLink>
        <div class="mini-avatar">{{ inicialesTop }}</div>
        <div class="topbar-datos">
          <strong>{{ nombre || 'Cargando...' }}</strong>
          <small>{{ rolNombre }}</small>
        </div>
      </div>
    </header>

    <div class="caja">
      <slot />
    </div>
  </div>
</template>
