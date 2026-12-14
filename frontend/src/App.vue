<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useDisplay } from 'vuetify'
import AppMenu from './components/AppMenu.vue'
import { useAuthStore } from './stores/auth'
import { useAvisoStore } from './stores/aviso'

const auth = useAuthStore()
const aviso = useAvisoStore()
const router = useRouter()
const { mobile } = useDisplay()

// No computador o menu começa aberto; no celular, fechado
const menu = ref(!mobile.value)

function sair() {
  auth.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <v-app>
    <template v-if="auth.autenticado">
      <v-app-bar color="primary">
        <v-app-bar-nav-icon aria-label="Abrir menu" @click="menu = !menu" />
        <v-app-bar-title>Oficina Mecânica</v-app-bar-title>
        <span v-if="!mobile" class="mr-4">
          <v-icon icon="mdi-account-circle" class="mr-1" />{{ auth.usuario?.nome }}
        </span>
        <v-btn prepend-icon="mdi-logout" @click="sair">Sair</v-btn>
      </v-app-bar>

      <AppMenu v-model="menu" :usuario="auth.usuario" />
    </template>

    <v-main class="bg-grey-lighten-4">
      <v-container>
        <router-view />
      </v-container>
    </v-main>

    <v-snackbar v-model="aviso.visivel" :color="aviso.cor" :timeout="4000">
      {{ aviso.mensagem }}
    </v-snackbar>
  </v-app>
</template>
