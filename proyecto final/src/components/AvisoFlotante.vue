<template>
  <Transition name="aviso-fade">
    <div v-if="visible" :class="['aviso-toast', 'aviso-' + tipo]">
      {{ mensaje }}
    </div>
  </Transition>
</template>

<script setup>
import { useAviso } from '../composables/useAviso.js'

const { visible, mensaje, tipo } = useAviso()
</script>

<style scoped>
.aviso-toast {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 9999;
  padding: 12px 20px;
  border-radius: 10px;
  color: #fff;
  font-weight: 600;
  font-size: 0.92rem;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
}
.aviso-ok { background: #16a34a; }
.aviso-err { background: #dc2626; }
.aviso-inf { background: #2563eb; }
.aviso-fade-enter-active, .aviso-fade-leave-active { transition: opacity 0.25s, transform 0.25s; }
.aviso-fade-enter-from, .aviso-fade-leave-to { opacity: 0; transform: translateY(10px); }
</style>
