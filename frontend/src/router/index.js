import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import LoginPage from '../pages/LoginPage.vue'
import HomePage from '../pages/HomePage.vue'
import OrdensPage from '../pages/OrdensPage.vue'
import MecanicosPage from '../pages/MecanicosPage.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'login', component: LoginPage, meta: { publica: true } },
    { path: '/', name: 'inicio', component: HomePage },
    { path: '/ordens', name: 'ordens', component: OrdensPage },
    { path: '/mecanicos', name: 'mecanicos', component: MecanicosPage },
    { path: '/:caminho(.*)*', redirect: '/' }
  ]
})

// Proteção de rotas: tudo é privado, exceto o que tiver meta.publica
router.beforeEach((to) => {
  const auth = useAuthStore()

  if (auth.token && !auth.tokenValido()) auth.logout()

  if (!to.meta.publica && !auth.autenticado) return { name: 'login' }
  if (to.name === 'login' && auth.autenticado) return { name: 'inicio' }
})

export default router
