import { createRouter, createWebHistory } from 'vue-router'

import AuctionsView from '@/views/AuctionsView.vue'
import ComingSoonView from '@/views/ComingSoonView.vue'
import HomeView from '@/views/HomeView.vue'
import NotFoundView from '@/views/NotFoundView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    {
      path: '/auctions',
      name: 'auctions',
      component: AuctionsView,
      // A missing or repeated ?category= means all categories.
      props: ({ query }) => ({
        categoryId: typeof query.category === 'string' ? query.category : '',
      }),
    },
    // TODO(TD-auctions-read-1): replace with the page of one auction.
    {
      path: '/auctions/:id',
      name: 'auction-detail',
      component: ComingSoonView,
      props: { title: 'Licitație' },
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
