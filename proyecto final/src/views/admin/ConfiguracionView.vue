<script setup>
import { reactive } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { DB, sesionActual, guardar } from '../../stores/db.js'
import { useAviso } from '../../composables/useAviso.js'
import MenuLateral from '../../components/MenuLateral.vue'

const router = useRouter()
const { aviso } = useAviso()
const sesion = sesionActual()
if (!sesion || sesion.rol !== 'admin') router.replace('/')

function crearEstadoInicial() {
  const cfg = DB.config || {}
  return {
    nombre: cfg.nombre || 'DBANU - ULEAM',
    correo: cfg.correo || 'bienestar@uleam.edu.ec',
    telefono: cfg.telefono || '(05) 262-0000',
    horario: cfg.horario || 'Lunes a viernes, 08:00 - 17:00',
    duracion: cfg.duracion || '45',
    anticipacion: cfg.anticipacion != null ? cfg.anticipacion : '0',
    limite: cfg.limite != null ? cfg.limite : '4',
    cancelacion: cfg.cancelacion != null ? cfg.cancelacion : '24',
    finde: cfg.finde != null ? cfg.finde : true,
    reprog: cfg.reprog != null ? cfg.reprog : true,
    recordatorio: cfg.recordatorio != null ? cfg.recordatorio : true,
    periodo: cfg.periodo || '2026-2',
    notaBeca: cfg.notaBeca != null ? cfg.notaBeca : '9.0',
    notaApr: cfg.notaApr != null ? cfg.notaApr : '7.0',
    cupos: cfg.cupos != null ? cfg.cupos : '5',
    docs: cfg.docs != null ? cfg.docs : true,
    notifBecas: cfg.notifBecas != null ? cfg.notifBecas : true,
    fuera: cfg.fuera != null ? cfg.fuera : false,
    frecuencia: cfg.frecuencia || 'Semanal',
    retencion: cfg.retencion || '90 días',
    mant: cfg.mant || 'Desactivado',
    autoBackup: cfg.autoBackup != null ? cfg.autoBackup : true,
    falloBackup: cfg.falloBackup != null ? cfg.falloBackup : false
  }
}

const form = reactive(crearEstadoInicial())

function restablecer() {
  Object.assign(form, crearEstadoInicial())
  aviso('Valores recargados', 'inf')
}

async function guardarConfig() {
  DB.config = { ...form }
  await guardar()
  aviso('Configuración guardada', 'ok')
}
</script>

<template>
  <div class="app">
    <MenuLateral rol="admin" pagina-activa="configuracion">
      <h1>Configuración avanzada</h1>
      <p class="texto-mini">Opciones generales para administrar el funcionamiento del sistema DBANU.</p>

      <form @submit.prevent="guardarConfig">
        <div class="tarjeta">
          <h2>Datos de la institución</h2>
          <div class="fila-campos">
            <div class="campo">
              <label>Nombre de la institución</label>
              <input v-model="form.nombre">
            </div>
            <div class="campo">
              <label>Correo de contacto</label>
              <input type="email" v-model="form.correo">
            </div>
            <div class="campo">
              <label>Teléfono</label>
              <input v-model="form.telefono">
            </div>
            <div class="campo">
              <label>Horario de atención</label>
              <input v-model="form.horario">
            </div>
          </div>
        </div>

        <div class="tarjeta">
          <h2>Citas y agenda</h2>
          <div class="fila-campos">
            <div class="campo">
              <label>Duración de la cita (minutos)</label>
              <select v-model="form.duracion">
                <option value="30">30</option>
                <option value="45">45</option>
                <option value="60">60</option>
              </select>
            </div>
            <div class="campo">
              <label>Días mínimos de anticipación</label>
              <input type="number" v-model="form.anticipacion" min="0">
            </div>
            <div class="campo">
              <label>Límite de citas por estudiante al mes</label>
              <input type="number" v-model="form.limite" min="1">
            </div>
            <div class="campo">
              <label>Cancelación mínima (horas)</label>
              <input type="number" v-model="form.cancelacion" min="0">
            </div>
          </div>
          <div class="fila-opciones">
            <label class="interruptor">
              <input type="checkbox" v-model="form.finde">
              <span class="interruptor-pista"></span>
              <span>Permitir agendar los fines de semana</span>
            </label>
            <label class="interruptor">
              <input type="checkbox" v-model="form.reprog">
              <span class="interruptor-pista"></span>
              <span>Permitir reprogramar citas</span>
            </label>
            <label class="interruptor">
              <input type="checkbox" v-model="form.recordatorio">
              <span class="interruptor-pista"></span>
              <span>Enviar recordatorio un día antes</span>
            </label>
          </div>
        </div>

        <div class="tarjeta">
          <h2>Becas y nivelación</h2>
          <div class="fila-campos">
            <div class="campo">
              <label>Periodo académico activo</label>
              <select v-model="form.periodo">
                <option value="2026-1">2026-1</option>
                <option value="2026-2">2026-2</option>
              </select>
            </div>
            <div class="campo">
              <label>Nota mínima para beca</label>
              <input type="number" step="0.1" v-model="form.notaBeca" min="0" max="10">
            </div>
            <div class="campo">
              <label>Nota mínima aprobatoria</label>
              <input type="number" step="0.1" v-model="form.notaApr" min="0" max="10">
            </div>
            <div class="campo">
              <label>Cupos por defecto por beca</label>
              <input type="number" v-model="form.cupos" min="1">
            </div>
          </div>
          <div class="fila-opciones">
            <label class="interruptor">
              <input type="checkbox" v-model="form.docs">
              <span class="interruptor-pista"></span>
              <span>Exigir todos los documentos en la postulación</span>
            </label>
            <label class="interruptor">
              <input type="checkbox" v-model="form.notifBecas">
              <span class="interruptor-pista"></span>
              <span>Notificar resultados de becas</span>
            </label>
            <label class="interruptor">
              <input type="checkbox" v-model="form.fuera">
              <span class="interruptor-pista"></span>
              <span>Permitir postulaciones fuera del periodo</span>
            </label>
          </div>
        </div>

        <div class="tarjeta">
          <h2>Respaldos y mantenimiento</h2>
          <div class="fila-campos">
            <div class="campo">
              <label>Frecuencia de respaldo</label>
              <select v-model="form.frecuencia">
                <option value="Diario">Diario</option>
                <option value="Semanal">Semanal</option>
                <option value="Mensual">Mensual</option>
              </select>
            </div>
            <div class="campo">
              <label>Retención de respaldos</label>
              <select v-model="form.retencion">
                <option value="30 días">30 días</option>
                <option value="90 días">90 días</option>
                <option value="1 año">1 año</option>
              </select>
            </div>
            <div class="campo">
              <label>Modo mantenimiento</label>
              <select v-model="form.mant">
                <option value="Desactivado">Desactivado</option>
                <option value="Programado">Programado</option>
                <option value="Activo">Activo</option>
              </select>
            </div>
          </div>
          <div class="fila-opciones">
            <label class="interruptor">
              <input type="checkbox" v-model="form.autoBackup">
              <span class="interruptor-pista"></span>
              <span>Respaldo automático</span>
            </label>
            <label class="interruptor">
              <input type="checkbox" v-model="form.falloBackup">
              <span class="interruptor-pista"></span>
              <span>Notificar si falla un respaldo</span>
            </label>
          </div>
          <p class="texto-mini">Los respaldos manuales están disponibles en <RouterLink to="/admin/datos">Datos</RouterLink>.</p>
        </div>

        <div class="tarjeta">
          <h2>Roles y permisos</h2>
          <p class="texto-mini">Resumen de los accesos definidos para cada tipo de usuario.</p>
          <div class="tabla">
            <table>
              <thead><tr><th>Módulo</th><th>Estudiante</th><th>Profesional</th><th>Administrador</th></tr></thead>
              <tbody>
                <tr><td>Citas</td><td>Agendar y ver las propias</td><td>Gestionar sus citas</td><td>Ver todas</td></tr>
                <tr><td>Becas</td><td>Postular y ver estado</td><td>-</td><td>Crear, revisar y aprobar</td></tr>
                <tr><td>Pacientes</td><td>-</td><td>Ver y agregar</td><td>Ver todos</td></tr>
                <tr><td>Usuarios</td><td>-</td><td>-</td><td>Crear, editar y eliminar</td></tr>
                <tr><td>Configuración</td><td>-</td><td>-</td><td>Acceso total</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="tarjeta acciones-config">
          <button type="button" class="btn-gris" @click="restablecer">Restablecer</button>
          <button type="submit">Guardar cambios</button>
        </div>
      </form>
    </MenuLateral>
  </div>
</template>
