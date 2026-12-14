<script setup>
import { computed, ref, watch } from 'vue'
import { useDisplay } from 'vuetify'
import { buscarCep } from '../services/viacep'
import { hoje } from '../utils/formatos'
import * as regras from '../utils/regras'

const props = defineProps({
  modelValue: Boolean,
  ordem: { type: Object, default: null },
  mecanicos: { type: Array, required: true },
  salvando: Boolean
})
const emit = defineEmits(['update:modelValue', 'salvar'])

const { mobile } = useDisplay()
const formulario = ref(null)
const dados = ref({})
const buscandoCep = ref(false)
const erroCep = ref('')

// Mecânicos inativos só aparecem se a ordem já for deles
const opcoes = computed(() =>
  props.mecanicos.filter((m) => m.ativo || m.id === props.ordem?.mecanicoId)
)

watch(
  () => props.modelValue,
  (aberto) => {
    if (!aberto) return
    erroCep.value = ''
    dados.value = props.ordem
      ? { ...props.ordem, cep: props.ordem.cep || '', endereco: props.ordem.endereco || '' }
      : {
          clienteNome: '', veiculo: '', placa: '', descricao: '', valor: '',
          dataEntrada: hoje(), concluida: false, cep: '', endereco: '', mecanicoId: null
        }
  }
)

async function consultarCep() {
  const cep = String(dados.value.cep || '').replace(/\D/g, '')
  erroCep.value = ''
  if (cep.length !== 8) return

  const registro = dados.value
  buscandoCep.value = true
  try {
    const endereco = await buscarCep(cep)
    registro.endereco = endereco
  } catch (erro) {
    erroCep.value = erro.message
  } finally {
    buscandoCep.value = false
  }
}

async function enviar() {
  const { valid } = await formulario.value.validate()
  if (valid) emit('salvar', { ...dados.value, valor: Number(dados.value.valor) })
}
</script>

<template>
  <v-dialog :model-value="modelValue" max-width="760" :fullscreen="mobile" persistent scrollable>
    <v-card :title="ordem ? 'Editar ordem de serviço' : 'Nova ordem de serviço'">
      <v-card-text>
        <v-form ref="formulario" @submit.prevent="enviar">
          <v-row dense>
            <v-col cols="12">
              <v-text-field
                v-model="dados.clienteNome"
                label="Nome do cliente"
                maxlength="100"
                :rules="[regras.obrigatorio, regras.minimo(3)]"
              />
            </v-col>
            <v-col cols="12" sm="8">
              <v-text-field
                v-model="dados.veiculo"
                label="Veículo"
                placeholder="Fiat Uno 2012"
                maxlength="100"
                :rules="[regras.obrigatorio, regras.minimo(2)]"
              />
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model="dados.placa"
                label="Placa"
                maxlength="8"
                :rules="[regras.obrigatorio, regras.placa]"
              />
            </v-col>
            <v-col cols="12">
              <v-textarea
                v-model="dados.descricao"
                label="Descrição do serviço"
                rows="3"
                maxlength="1000"
                :rules="[regras.obrigatorio, regras.minimo(5)]"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="dados.valor"
                label="Valor"
                type="number"
                min="0"
                step="0.01"
                prefix="R$"
                :rules="[regras.valorPositivo]"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="dados.dataEntrada"
                label="Data de entrada"
                type="date"
                :rules="[regras.obrigatorio, regras.dataMinima]"
              />
            </v-col>
            <v-col cols="12">
              <v-autocomplete
                v-model="dados.mecanicoId"
                :items="opcoes"
                item-title="nome"
                item-value="id"
                label="Mecânico responsável"
                no-data-text="Cadastre um mecânico ativo primeiro"
                :rules="[regras.obrigatorio]"
              />
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model="dados.cep"
                label="CEP do cliente (opcional)"
                maxlength="9"
                :loading="buscandoCep"
                :error-messages="erroCep"
                :rules="[regras.cep]"
                append-inner-icon="mdi-magnify"
                @click:append-inner="consultarCep"
                @update:model-value="consultarCep"
              />
            </v-col>
            <v-col cols="12" sm="8">
              <v-text-field v-model="dados.endereco" label="Endereço" maxlength="200" />
            </v-col>
            <v-col cols="12">
              <v-switch v-model="dados.concluida" label="Serviço concluído" color="primary" hide-details />
            </v-col>
          </v-row>
          <button type="submit" hidden />
        </v-form>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn :disabled="salvando" @click="emit('update:modelValue', false)">Cancelar</v-btn>
        <v-btn color="primary" variant="flat" :loading="salvando" :disabled="buscandoCep" @click="enviar">
          Salvar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
