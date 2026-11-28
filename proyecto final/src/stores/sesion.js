import { defineStore } from 'pinia'
import { ref } from 'vue'

const CLAVE = 'dbanu_sesion_simple'

export const useSesion = defineStore('sesion', () => {
  const sesion = ref(null)

  function cargar() {
    try { sesion.value = JSON.parse(localStorage.getItem(CLAVE)) }
    catch { sesion.value = null }
  }

  function entrar(cuenta) {
    sesion.value = { usuario: cuenta.usuario, rol: cuenta.rol, perfil: cuenta.perfil }
    localStorage.setItem(CLAVE, JSON.stringify(sesion.value))
  }

  function salir() {
    sesion.value = null
    localStorage.removeItem(CLAVE)
  }

  function inicioDe(rol) {
    if (rol === 'alumno') return '/estudiante/inicio'
    if (rol === 'pro')    return '/profesional/inicio'
    return '/admin/registros'
  }

  cargar()

  return { sesion, entrar, salir, inicioDe }
})
