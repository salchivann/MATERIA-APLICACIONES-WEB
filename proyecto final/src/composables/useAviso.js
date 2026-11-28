import { ref } from 'vue'

const visible = ref(false)
const mensaje = ref('')
const tipo = ref('inf')
let timer = null

export function useAviso() {
  function aviso(texto, clase = 'inf') {
    mensaje.value = texto
    tipo.value = clase
    visible.value = true
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      visible.value = false
    }, 3000)
  }

  return { visible, mensaje, tipo, aviso }
}
