<script setup>
defineProps({
  modelValue: Boolean,
  titulo: { type: String, default: 'Confirmar' },
  mensagem: { type: String, required: true },
  carregando: Boolean
})
const emit = defineEmits(['update:modelValue', 'confirmar'])
</script>

<template>
  <v-dialog :model-value="modelValue" max-width="420" @update:model-value="emit('update:modelValue', $event)">
    <v-card :title="titulo" :text="mensagem">
      <v-card-actions>
        <v-spacer />
        <v-btn :disabled="carregando" @click="emit('update:modelValue', false)">Cancelar</v-btn>
        <v-btn color="error" variant="flat" :loading="carregando" @click="emit('confirmar')">Excluir</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
