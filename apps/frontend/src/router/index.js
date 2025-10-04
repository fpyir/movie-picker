import { createRouter, createWebHistory } from 'vue-router'
import { authService } from '../services/auth'
import Home from '../views/Home.vue'
import Movies from '../views/Movies.vue'
import Picker from '../views/Picker.vue'
import Room from '../views/Room.vue'
import Login from '../views/Login.vue'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { requiresGuest: true }
  },
  {
    path: '/',
    name: 'Home',
    component: Home,
    meta: { requiresAuth: true }
  },
  {
    path: '/room',
    name: 'Room',
    component: Room,
    meta: { requiresAuth: true }
  },
  {
    path: '/movies',
    name: 'Movies',
    component: Movies,
    meta: { requiresAuth: true }
  },
  {
    path: '/picker',
    name: 'Picker',
    component: Picker,
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const isAuthenticated = authService.isAuthenticated()

  if (to.meta.requiresAuth && !isAuthenticated) {
    next('/login')
  } else if (to.meta.requiresGuest && isAuthenticated) {
    next('/')
  } else {
    next()
  }
})

export default router
