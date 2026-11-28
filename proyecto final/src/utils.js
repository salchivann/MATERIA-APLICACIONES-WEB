// Funciones utilitarias compartidas

export function escapar(texto) {
  return String(texto == null ? '' : texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export function iniciales(nombre) {
  const limpio = String(nombre || '').replace(/^(Lic\.|Dra\.|Dr\.)\s*/i, '')
  const partes = limpio.trim().split(/\s+/)
  const primera = (partes[0] || '')[0] || ''
  const segunda = (partes[1] || '')[0] || ''
  return (primera + segunda).toUpperCase()
}

export function fechaHoy() {
  return new Date().toISOString().split('T')[0]
}

export function fechaMas(dias) {
  const fecha = new Date()
  fecha.setDate(fecha.getDate() + dias)
  return fecha.toISOString().split('T')[0]
}

export function fechaBonita(fecha) {
  if (!fecha) return '-'
  const partes = fecha.split('-')
  const meses = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']
  return Number(partes[2]) + ' ' + meses[Number(partes[1]) - 1] + ' ' + partes[0]
}

export function estadoClase(estado) {
  if (estado === 'Pendiente') return 'e-pend'
  if (estado === 'Atendida')  return 'e-ok'
  if (estado === 'Cancelada') return 'e-no'
  return 'e-proc'
}

export function fechaTexto() {
  const texto = new Date().toLocaleDateString('es-ES', {
    weekday: 'long', day: 'numeric', month: 'long'
  })
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

export const CORREO = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/

export const HORAS_CITA = [
  '08:00','08:45','09:30','10:15','11:00','11:45',
  '14:00','14:45','15:30','16:15'
]
