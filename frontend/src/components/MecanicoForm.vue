<script setup>
import { ref, watch } from 'vue'
import { useDisplay } from 'vuetify'
import { obrigatorio, minimo, telefone } from '../utils/regras'

const props = defineProps({
  modelValue: Boolean,
  mecanico: { type: Object, default: null },
  salvando: Boolean
})
const emit = defineEmits(['update:modelValue', 'salvar'])

const { mobile } = useDisplay()
const formulario = ref(null)
const dados = ref({})

// Ao abrir, carrega o registro em edição ou um formulário vazio
watch(
  () => props.modelValue,
  (aberto) => {
    if (!aberto) return
    dados.value = props.mecanico
      ? { ...props.mecanico }
      : { nome: '', especialidade: '', telefone: '', ativo: true }
  }
)

async function enviar() {
  const { valid } = await formulario.value.validate()
  if (valid) emit('salvar', { ...dados.value })
}
</script>

<template>
  <v-dialog :model-value="modelValue" max-width="520" :fullscreen="mobile" persistent>
    <v-card :title="mecanico ? 'Editar mecânico' : 'Novo mecânico'">
      <v-card-text>
        <v-form ref="formulario" @submit.prevent="enviar">
          <v-text-field v-model="dados.nome" label="Nome" maxlength="100" :rules="[obrigatorio, minimo(3)]" />
          <v-text-field
            v-model="dados.especialidade"
            label="Especialidade"
            maxlength="80"
            :rules="[obrigatorio, minimo(2)]"
          />
          <v-text-field
            v-model="dados.telefone"
            label="Telefone"
            placeholder="(65) 99999-0000"
            maxlength="20"
            :rules="[obrigatorio, telefone]"
          />
          <v-switch v-model="dados.ativo" label="Ativo" color="primary" hide-details />
          <button type="submit" hidden />
        </v-form>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn :disabled="salvando" @click="emit('update:modelValue', false)">Cancelar</v-btn>
        <v-btn color="primary" variant="flat" :loading="salvando" @click="enviar">Salvar</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
