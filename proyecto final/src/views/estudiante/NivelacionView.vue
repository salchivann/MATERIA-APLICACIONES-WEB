<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { DB, sesionActual, sesionReactiva } from '../../stores/db.js'
import MenuLateral from '../../components/MenuLateral.vue'

const router = useRouter()
const sesion = sesionActual()
if (!sesion || sesion.rol !== 'alumno') router.replace('/')

const yo = sesionReactiva.linkedId

const notas = computed(() =>
  DB.nivelacion
    .filter(n => n.alumno === yo)
    .slice()
    .sort((a, b) => {
      if (a.periodo === b.periodo) return a.materia.localeCompare(b.materia)
      return b.periodo.localeCompare(a.periodo)
    })
)
</script>

<template>
  <div class="app">
    <MenuLateral rol="alumno" pagina-activa="nivelacion">
      <h1>Nivelacion</h1>
      <div class="tarjeta">
        <p v-if="notas.length === 0" class="vacio">No hay notas registradas para tu cuenta.</p>
        <div v-else class="tabla">
          <table>
            <thead>
              <tr><th>Periodo lectivo</th><th>Materia</th><th>Nota final</th></tr>
            </thead>
            <tbody>
              <tr v-for="n in notas" :key="n.id">
                <td>{{ n.periodo }}</td>
                <td>{{ n.materia }}</td>
                <td>{{ Number(n.notaFinal).toFixed(1) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </MenuLateral>
  </div>
</template>


