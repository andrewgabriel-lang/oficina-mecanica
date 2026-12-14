<script setup>
import { onMounted, ref } from 'vue'
import MecanicoForm from '../components/MecanicoForm.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import { api } from '../services/api'
import { useAvisoStore } from '../stores/aviso'

const aviso = useAvisoStore()

const mecanicos = ref([])
const carregando = ref(false)
const salvando = ref(false)
const excluindo = ref(false)
const formAberto = ref(false)
const confirmaAberto = ref(false)
const selecionado = ref(null)

const cabecalhos = [
  { title: 'Nome', key: 'nome' },
  { title: 'Especialidade', key: 'especialidade' },
  { title: 'Telefone', key: 'telefone' },
  { title: 'Ativo', key: 'ativo' },
  { title: 'Ações', key: 'acoes', sortable: false, align: 'end' }
]

async function carregar() {
  carregando.value = true
  try {
    mecanicos.value = await api.get('/mecanicos')
  } catch (e) {
    aviso.erro(e.message)
  } finally {
    carregando.value = false
  }
}

function novo() {
  selecionado.value = null
  formAberto.value = true
}

async function editar(item) {
  try {
    selecionado.value = await api.get(`/mecanicos/${item.id}`)
    formAberto.value = true
  } catch (e) {
    aviso.erro(e.message)
  }
}

async function salvar(dados) {
  salvando.value = true
  try {
    if (selecionado.value) await api.put(`/mecanicos/${selecionado.value.id}`, dados)
    else await api.post('/mecanicos', dados)

    aviso.sucesso('Mecânico salvo')
    formAberto.value = false
    await carregar()
  } catch (e) {
    aviso.erro(e.message)
  } finally {
    salvando.value = false
  }
}

function pedirExclusao(item) {
  selecionado.value = item
  confirmaAberto.value = true
}

async function excluir() {
  excluindo.value = true
  try {
    await api.delete(`/mecanicos/${selecionado.value.id}`)
    aviso.sucesso('Mecânico excluído')
    await carregar()
  } catch (e) {
    aviso.erro(e.message)
  } finally {
    excluindo.value = false
    confirmaAberto.value = false
  }
}

onMounted(carregar)
</script>

<template>
  <div class="d-flex flex-wrap justify-space-between align-center ga-2 mb-4">
    <h1 class="text-h5">Mecânicos</h1>
    <v-btn color="primary" prepend-icon="mdi-plus" @click="novo">Novo mecânico</v-btn>
  </div>

  <v-card>
    <v-data-table
      :headers="cabecalhos"
      :items="mecanicos"
      :loading="carregando"
      mobile-breakpoint="sm"
      loading-text="Carregando..."
      no-data-text="Nenhum mecânico cadastrado"
      items-per-page-text="Itens por página"
    >
      <template #item.ativo="{ item }">
        <v-chip :color="item.ativo ? 'success' : 'grey'" size="small">{{ item.ativo ? 'Sim' : 'Não' }}</v-chip>
      </template>
      <template #item.acoes="{ item }">
        <v-btn icon="mdi-pencil" size="small" variant="text" aria-label="Editar" @click="editar(item)" />
        <v-btn icon="mdi-delete" size="small" variant="text" color="error" aria-label="Excluir" @click="pedirExclusao(item)" />
      </template>
    </v-data-table>
  </v-card>

  <MecanicoForm v-model="formAberto" :mecanico="selecionado" :salvando="salvando" @salvar="salvar" />
  <ConfirmDialog
    v-model="confirmaAberto"
    titulo="Excluir mecânico"
    :mensagem="`Excluir ${selecionado?.nome}?`"
    :carregando="excluindo"
    @confirmar="excluir"
  />
</template>
