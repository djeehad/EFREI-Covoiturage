import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/home.vue'
import AuthUser from '../components/AuthUser.vue'
import ProfilUser from '../components/ProfilUser.vue'
import ListeTrajet from '../components/ListeTrajet.vue'
import AboutUs from '../components/AboutUs.vue'

const routes = [
  { path: '/', name: 'Home', component: Home },
  { path: '/auth', name: 'Auth', component: AuthUser },
  { path: '/profil', name: 'Profil', component: ProfilUser, meta: { requiresAuth: true } },
  { path: '/trajets', name: 'Trajets', component: ListeTrajet },
  { path: '/about', name: 'About', component: AboutUs }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Guard pour protéger les routes
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  if (to.meta.requiresAuth && !token) {
    next('/auth')
  } else {
    next()
  }
})

export default router