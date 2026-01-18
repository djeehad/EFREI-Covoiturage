import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './assets/main.css'

// Créer l'application Vue
const app = createApp(App)

// Utiliser le router
app.use(router)

// Monter l'application sur l'élément #app
app.mount('#app')

console.log('🚗 EFREI Covoiturage')