<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { DB, sesionActual, guardar, reiniciarDatos, restaurarDatos } from '../../stores/db.js'
import { useAviso } from '../../composables/useAviso.js'
import MenuLateral from '../../components/MenuLateral.vue'

const router = useRouter()
const { aviso } = useAviso()
const sesion = sesionActual()
if (!sesion || sesion.rol !== 'admin') router.replace('/')

const errorDatos = ref('')
const estadoTexto = ref('')

function descargar() {
  const texto = JSON.stringify(DB, null, 2)
  const blob = new Blob([texto], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = 'dbanu_datos.json'
  enlace.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  aviso('Respaldo descargado', 'ok')
}

function subirArchivo(evento) {
  const file = evento.target.files?.[0]
  errorDatos.value = ''
  if (!file) return

  const lector = new FileReader()
  lector.onload = async () => {
    try {
      const datos = JSON.parse(lector.result)
      if (
        !Array.isArray(datos.servicios) ||
        !Array.isArray(datos.profesionales) ||
        !Array.isArray(datos.alumnos) ||
        !Array.isArray(datos.cuentas) ||
        !Array.isArray(datos.citas)
      ) {
        errorDatos.value = 'Ese archivo no es un respaldo de DBANU'
        return
      }
      const tieneAdmin = datos.cuentas.some(c => c.rol === 'admin')
      if (!tieneAdmin) {
        errorDatos.value = 'El archivo no tiene una cuenta de administrador'
        return
      }
      await restaurarDatos(datos)
      errorDatos.value = ''
      estadoTexto.value = 'Datos cargados correctamente.'
      aviso('Datos cargados', 'ok')
    } catch {
      errorDatos.value = 'No se pudo leer el archivo'
    }
  }
  lector.readAsText(file)
}

async function resetear() {
  if (!confirm('¿Borrar todos los datos y volver a los de ejemplo?')) return
  await reiniciarDatos()
  errorDatos.value = ''
  estadoTexto.value = ''
  aviso('Datos restablecidos', 'inf')
}
</script>

<template>
  <div class="app">
    <MenuLateral rol="admin" pagina-activa="datos">
      <h1>Datos</h1>
      <div class="resumen">
        <div class="res"><span class="num">{{ DB.alumnos.length }}</span><span class="txt">Alumnos</span></div>
        <div class="res"><span class="num">{{ DB.profesionales.length }}</span><span class="txt">Profesionales</span></div>
        <div class="res"><span class="num">{{ DB.cuentas.length }}</span><span class="txt">Cuentas</span></div>
        <div class="res"><span class="num">{{ DB.citas.length }}</span><span class="txt">Citas</span></div>
      </div>

      <div class="tarjeta">
        <h2>Respaldo</h2>
        <p class="texto-mini">Descarga todos los datos actuales del sistema como archivo JSON.</p>
        <button @click="descargar">Descargar respaldo</button>
      </div>

      <div class="tarjeta">
        <h2>Restaurar</h2>
        <p class="texto-mini">Carga un archivo JSON exportado previamente para restaurar los datos.</p>
        <input type="file" accept=".json,application/json" @change="subirArchivo">
        <p v-if="errorDatos" class="error-formulario">{{ errorDatos }}</p>
        <p v-if="estadoTexto" style="color:var(--verde);font-size:.88rem;margin-top:8px">{{ estadoTexto }}</p>
      </div>

      <div class="tarjeta">
        <h2>Reiniciar</h2>
        <p class="texto-mini">Borra los cambios actuales y vuelve a cargar los datos de ejemplo.</p>
        <button class="btn-rojo" @click="resetear">Restablecer datos de ejemplo</button>
      </div>
    </MenuLateral>
  </div>
</template>
