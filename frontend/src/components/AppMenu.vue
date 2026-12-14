<script setup>
defineProps({
  modelValue: Boolean,
  usuario: { type: Object, default: null }
})
defineEmits(['update:modelValue'])

const itens = [
  { titulo: 'Início', icone: 'mdi-home', rota: '/' },
  { titulo: 'Ordens de serviço', icone: 'mdi-clipboard-text', rota: '/ordens' },
  { titulo: 'Mecânicos', icone: 'mdi-account-wrench', rota: '/mecanicos' }
]
</script>

<template>
  <v-navigation-drawer :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <v-list-item
      v-if="usuario"
      prepend-icon="mdi-account-circle"
      :title="usuario.nome"
      :subtitle="usuario.email"
      class="py-3"
    />
    <v-divider />
    <v-list nav>
      <v-list-item
        v-for="item in itens"
        :key="item.rota"
        :to="item.rota"
        :prepend-icon="item.icone"
        :title="item.titulo"
        exact
      />
    </v-list>
  </v-navigation-drawer>
</template>
