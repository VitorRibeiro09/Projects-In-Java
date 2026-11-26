import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { keycloak } from './keycloak'

import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'

import axios from 'axios'

axios.defaults.baseURL = 'http://localhost:8080/'

// Antes de cada requisição: renova o token (se for expirar) e envia no cabeçalho
axios.interceptors.request.use(async (config) => {
  await keycloak.updateToken(30)
  config.headers.Authorization = `Bearer ${keycloak.token}`
  return config
})

// O sistema só é montado depois que o usuário fez login no Keycloak
keycloak
  .init({ onLoad: 'login-required', pkceMethod: 'S256' })
  .then(() => {
    const app = createApp(App)

    const pinia = createPinia()
    pinia.use(piniaPluginPersistedstate)

    app.use(pinia)
    app.use(router)

    app.mount('#app')
  })
  .catch(() => {
    document.body.textContent = 'Não foi possível conectar ao Keycloak.'
  })
