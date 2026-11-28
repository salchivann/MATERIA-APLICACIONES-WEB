<script setup>
import { useRouter } from 'vue-router'
import { DB, sesionActual } from '../../stores/db.js'
import MenuLateral from '../../components/MenuLateral.vue'

const router = useRouter()
const sesion = sesionActual()
if (!sesion || sesion.rol !== 'admin') router.replace('/')
</script>

<template>
  <div class="app">
    <MenuLateral rol="admin" pagina-activa="perfil">
      <h1>Perfil del sistema</h1>
      <div class="resumen">
        <div class="res"><span class="num">{{ DB.alumnos.length }}</span><span class="txt">Alumnos</span></div>
        <div class="res"><span class="num">{{ DB.profesionales.length }}</span><span class="txt">Profesionales</span></div>
        <div class="res"><span class="num">{{ DB.servicios.length }}</span><span class="txt">Servicios</span></div>
        <div class="res"><span class="num">{{ DB.citas.length }}</span><span class="txt">Citas</span></div>
      </div>
      <div class="tarjeta">
        <h2>Administracion</h2>
        <p class="texto-mini">Para gestionar usuarios y datos avanzados, usa el panel de Supabase.</p>
        <a href="https://supabase.com/dashboard" target="_blank" class="btn-gris" style="display:inline-block;padding:.5rem 1rem;text-decoration:none;border-radius:7px;margin-top:.5rem">
          Ir a Supabase Dashboard
        </a>
      </div>
    </MenuLateral>
  </div>
</template>
