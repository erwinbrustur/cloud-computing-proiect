import { createRouter, createWebHistory } from 'vue-router'

import ComingSoonView from '@/views/ComingSoonView.vue'
import HomeView from '@/views/HomeView.vue'
import NotFoundView from '@/views/NotFoundView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    // TODO(TD-web-foundation-1): replace with the list of auctions.
    {
      path: '/auctions',
      name: 'auctions',
      component: ComingSoonView,
      props: { title: 'Licitații' },
    },
    // TODO(TD-web-foundation-2): replace with the form that adds an auction.
    {
      path: '/auctions/new',
      name: 'auction-new',
      component: ComingSoonView,
      props: { title: 'Adaugă licitație' },
    },
    // TODO(TD-web-foundation-3): replace with the sign-in form.
    {
      path: '/login',
      name: 'login',
      component: ComingSoonView,
      props: { title: 'Autentificare' },
    },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView },
  ],
})

export default router
