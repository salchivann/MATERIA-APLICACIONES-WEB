<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { DB, entrar, inicioDe } from '../stores/db.js'
import { useAviso } from '../composables/useAviso.js'

const router = useRouter()
const { aviso } = useAviso()

const usuario = ref('')
const clave = ref('')
const errorUsuario = ref('')
const errorClave = ref('')
const cargando = ref(false)

function limpiarError(campo) {
  if (campo === 'u') errorUsuario.value = ''
  if (campo === 'p') errorClave.value = ''
}

async function ingresar() {
  errorUsuario.value = ''
  errorClave.value = ''

  let hayError = false
  if (!usuario.value.trim()) {
    errorUsuario.value = 'Escribe tu usuario'
    hayError = true
  }
  if (!clave.value.trim()) {
    errorClave.value = 'Escribe tu contraseña'
    hayError = true
  }
  if (hayError) return

  cargando.value = true
  try {
    const sesion = await entrar(usuario.value.trim(), clave.value.trim())
    aviso('Bienvenido/a', 'ok')
    setTimeout(() => {
      router.push(inicioDe(sesion.rol))
    }, 300)
  } catch (e) {
    errorClave.value = 'Usuario o contraseña incorrectos'
    aviso('No se pudo entrar', 'err')
  } finally {
    cargando.value = false
  }
}

function llenarDemo(rolBuscado) {
  const cuenta = DB.cuentas.find(c => {
    if (rolBuscado === 'pro') return c.rol === 'pro' || c.rol === 'profesional'
    return c.rol === rolBuscado
  })
  if (!cuenta) return
  usuario.value = cuenta.usuario
  clave.value = cuenta.clave
  errorUsuario.value = ''
  errorClave.value = ''
}
</script>

<template>
  <div class="login">
    <div class="logo-caja">
      <img src="/img/logo.png" alt="logo">
    </div>
    <h1>DBANU</h1>
    <p class="sub">Bienestar Estudiantil</p>
    <form @submit.prevent="ingresar">
      <div class="campo">
        <label>Usuario</label>
        <input v-model="usuario" @input="limpiarError('u')">
        <small>{{ errorUsuario }}</small>
      </div>
      <div class="campo">
        <label>Clave</label>
        <input v-model="clave" type="password" @input="limpiarError('p')">
        <small>{{ errorClave }}</small>
      </div>
      <button style="width:100%" :disabled="cargando">
        {{ cargando ? 'Entrando...' : 'Entrar' }}
      </button>
    </form>
    <div class="login-bot">
      <button type="button" class="btn-gris" @click="llenarDemo('alumno')">Alumno</button>
      <button type="button" class="btn-gris" @click="llenarDemo('pro')">Pro</button>
      <button type="button" class="btn-gris" @click="llenarDemo('admin')">Admin</button>
    </div>
  </div>
</template>
