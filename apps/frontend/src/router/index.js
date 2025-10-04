import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Movies from '../views/Movies.vue'
import Picker from '../views/Picker.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/movies',
    name: 'Movies',
    component: Movies
  },
  {
    path: '/picker',
    name: 'Picker',
    component: Picker
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
