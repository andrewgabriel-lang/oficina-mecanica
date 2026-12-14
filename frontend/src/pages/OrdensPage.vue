<script setup>
import { onMounted, ref } from 'vue'
import OrdemForm from '../components/OrdemForm.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import { api } from '../services/api'
import { useAvisoStore } from '../stores/aviso'
import { formatarData, formatarMoeda } from '../utils/formatos'

const aviso = useAvisoStore()

const ordens = ref([])
const mecanicos = ref([])
const carregando = ref(false)
const salvando = ref(false)
const excluindo = ref(false)
const formAberto = ref(false)
const confirmaAberto = ref(false)
const selecionada = ref(null)

const filtrosVazios = () => ({ cliente: '', placa: '', mecanicoId: null, concluida: null })
const filtros = ref(filtrosVazios())

const situacoes = [
  { title: 'Concluídas', value: 'true' },
  { title: 'Em aberto', value: 'false' }
]

const cabecalhos = [
  { title: 'Cliente', key: 'clienteNome' },
  { title: 'Veículo', key: 'veiculo' },
  { title: 'Placa', key: 'placa' },
  { title: 'Mecânico', key: 'mecanicoNome' },
  { title: 'Entrada', key: 'dataEntrada' },
  { title: 'Valor', key: 'valor', align: 'end' },
  { title: 'Situação', key: 'concluida' },
  { title: 'Ações', key: 'acoes', sortable: false, align: 'end' }
]

// Os filtros são enviados à API pela query string
async function carregar() {
  const query = new URLSearchParams()
  for (const [chave, valor] of Object.entries(filtros.value)) {
    if (valor !== null && valor !== '') query.set(chave, valor)
  }

  carregando.value = true
  try {
    ordens.value = await api.get(`/ordens?${query}`)
  } catch (e) {
    aviso.erro(e.message)
  } finally {
    carregando.value = false
  }
}

async function carregarMecanicos() {
  try {
    mecanicos.value = await api.get('/mecanicos')
  } catch (e) {
    aviso.erro(e.message)
  }
}

function limpar() {
  filtros.value = filtrosVazios()
  carregar()
}

function novo() {
  selecionada.value = null
  formAberto.value = true
}

async function editar(item) {
  try {
    selecionada.value = await api.get(`/ordens/${item.id}`)
    formAberto.value = true
  } catch (e) {
    aviso.erro(e.message)
  }
}

async function salvar(dados) {
  salvando.value = true
  try {
    if (selecionada.value) await api.put(`/ordens/${selecionada.value.id}`, dados)
    else await api.post('/ordens', dados)

    aviso.sucesso('Ordem de serviço salva')
    formAberto.value = false
    await carregar()
  } catch (e) {
    aviso.erro(e.message)
  } finally {
    salvando.value = false
  }
}

function pedirExclusao(item) {
  selecionada.value = item
  confirmaAberto.value = true
}

async function excluir() {
  excluindo.value = true
  try {
    await api.delete(`/ordens/${selecionada.value.id}`)
    aviso.sucesso('Ordem de serviço excluída')
    confirmaAberto.value = false
    await carregar()
  } catch (e) {
    aviso.erro(e.message)
  } finally {
    excluindo.value = false
  }
}

onMounted(() => {
  carregar()
  carregarMecanicos()
})
</script>

<template>
  <div class="d-flex flex-wrap justify-space-between align-center ga-2 mb-4">
    <h1 class="text-h5">Ordens de serviço</h1>
    <v-btn color="primary" prepend-icon="mdi-plus" @click="novo">Nova ordem</v-btn>
  </div>

  <v-card class="pa-4 mb-4">
    <v-form @submit.prevent="carregar">
      <v-row dense>
        <v-col cols="12" sm="6" md="3">
          <v-text-field v-model="filtros.cliente" label="Cliente" hide-details />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-text-field v-model="filtros.placa" label="Placa" hide-details />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-select
            v-model="filtros.mecanicoId"
            :items="mecanicos"
            item-title="nome"
            item-value="id"
            label="Mecânico"
            clearable
            hide-details
          />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-select v-model="filtros.concluida" :items="situacoes" label="Situação" clearable hide-details />
        </v-col>
      </v-row>
      <div class="d-flex justify-end ga-2 mt-3">
        <v-btn variant="text" @click="limpar">Limpar</v-btn>
        <v-btn type="submit" color="primary" prepend-icon="mdi-magnify" :loading="carregando">Buscar</v-btn>
      </div>
    </v-form>
  </v-card>

  <v-card>
    <v-data-table
      :headers="cabecalhos"
      :items="ordens"
      :loading="carregando"
      mobile-breakpoint="md"
      loading-text="Carregando..."
      no-data-text="Nenhuma ordem encontrada"
      items-per-page-text="Itens por página"
    >
      <template #item.dataEntrada="{ item }">{{ formatarData(item.dataEntrada) }}</template>
      <template #item.valor="{ item }">{{ formatarMoeda(item.valor) }}</template>
      <template #item.concluida="{ item }">
        <v-chip :color="item.concluida ? 'success' : 'secondary'" size="small">
          {{ item.concluida ? 'Concluída' : 'Em aberto' }}
        </v-chip>
      </template>
      <template #item.acoes="{ item }">
        <v-btn icon="mdi-pencil" size="small" variant="text" aria-label="Editar" @click="editar(item)" />
        <v-btn icon="mdi-delete" size="small" variant="text" color="error" aria-label="Excluir" @click="pedirExclusao(item)" />
      </template>
    </v-data-table>
  </v-card>

  <OrdemForm
    v-model="formAberto"
    :ordem="selecionada"
    :mecanicos="mecanicos"
    :salvando="salvando"
    @salvar="salvar"
  />
  <ConfirmDialog
    v-model="confirmaAberto"
    titulo="Excluir ordem"
    :mensagem="`Excluir a ordem de ${selecionada?.clienteNome} (${selecionada?.placa})?`"
    :carregando="excluindo"
    @confirmar="excluir"
  />
</template>
