<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { obrigatorio, email as regraEmail } from '../utils/regras'

const auth = useAuthStore()
const router = useRouter()

const formulario = ref(null)
const email = ref('')
const senha = ref('')
const mostrarSenha = ref(false)
const carregando = ref(false)
const erro = ref('')

async function entrar() {
  erro.value = ''
  const { valid } = await formulario.value.validate()
  if (!valid) return

  carregando.value = true
  try {
    await auth.login(email.value.trim(), senha.value)
    router.push({ name: 'inicio' })
  } catch (e) {
    erro.value = e.message
  } finally {
    carregando.value = false
  }
}
</script>

<template>
  <v-row justify="center" class="mt-8">
    <v-col cols="12" sm="8" md="5" lg="4">
      <v-card class="pa-4">
        <div class="text-center mb-4">
          <v-icon icon="mdi-car-wrench" size="56" color="primary" />
          <h1 class="text-h5 mt-2">Oficina Mecânica</h1>
        </div>

        <v-alert v-if="erro" type="error" variant="tonal" class="mb-4">{{ erro }}</v-alert>

        <v-form ref="formulario" @submit.prevent="entrar">
          <v-text-field
            v-model="email"
            label="E-mail"
            type="email"
            autocomplete="username"
            prepend-inner-icon="mdi-email"
            :rules="[obrigatorio, regraEmail]"
          />
          <v-text-field
            v-model="senha"
            label="Senha"
            :type="mostrarSenha ? 'text' : 'password'"
            autocomplete="current-password"
            prepend-inner-icon="mdi-lock"
            :append-inner-icon="mostrarSenha ? 'mdi-eye-off' : 'mdi-eye'"
            :rules="[obrigatorio]"
            @click:append-inner="mostrarSenha = !mostrarSenha"
          />
          <v-btn type="submit" color="primary" size="large" block :loading="carregando">Entrar</v-btn>
        </v-form>
      </v-card>
    </v-col>
  </v-row>
</template>
