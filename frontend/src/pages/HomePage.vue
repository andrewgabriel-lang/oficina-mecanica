<script setup>
import { computed, onMounted, ref } from 'vue'
import { api } from '../services/api'
import { useAuthStore } from '../stores/auth'
import { useAvisoStore } from '../stores/aviso'

const auth = useAuthStore()
const aviso = useAvisoStore()
const ordens = ref([])
const mecanicos = ref([])
const carregando = ref(false)

const cartoes = computed(() => [
  { titulo: 'Ordens em aberto', valor: ordens.value.filter((o) => !o.concluida).length, icone: 'mdi-progress-wrench', rota: '/ordens' },
  { titulo: 'Ordens concluídas', valor: ordens.value.filter((o) => o.concluida).length, icone: 'mdi-check-circle', rota: '/ordens' },
  { titulo: 'Mecânicos ativos', valor: mecanicos.value.filter((m) => m.ativo).length, icone: 'mdi-account-wrench', rota: '/mecanicos' }
])

onMounted(async () => {
  carregando.value = true
  try {
    ;[ordens.value, mecanicos.value] = await Promise.all([api.get('/ordens'), api.get('/mecanicos')])
  } catch (e) {
    aviso.erro(e.message)
  } finally {
    carregando.value = false
  }
})
</script>

<template>
  <h1 class="text-h5 mb-4">Olá, {{ auth.usuario?.nome }}</h1>
  <v-row>
    <v-col v-for="cartao in cartoes" :key="cartao.titulo" cols="12" sm="4">
      <v-card :to="cartao.rota" :loading="carregando">
        <v-card-item :prepend-icon="cartao.icone">
          <v-card-subtitle>{{ cartao.titulo }}</v-card-subtitle>
          <v-card-title class="text-h4">{{ carregando ? '…' : cartao.valor }}</v-card-title>
        </v-card-item>
      </v-card>
    </v-col>
  </v-row>
</template>
