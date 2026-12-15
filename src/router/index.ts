import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import SetBalanceView from '../views/SetBalanceView.vue'
import SetRtpView from '../views/SetRtpView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/set-balance',
      name: 'set-balance',
      component: SetBalanceView,
    },
    {
      path: '/set-rtp',
      name: 'set-rtp',
      component: SetRtpView,
    },
    {
      path: '/query-rtp',
      name: 'query-rtp',
      component: () => import('../views/QueryRtpView.vue'),
    },
  ],
})

export default router
