import { fileURLToPath, URL } from 'node:url'
import https from 'node:https'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), vueJsx(), vueDevTools()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: true,
    proxy: {
      // 接口一：领取救济金（fortunepurple）
      '/api-relief': {
        target: 'https://fortunepurple.com',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/api-relief/, ''),
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq) => {
            proxyReq.setHeader('origin', 'https://fortunepurple.com')
            proxyReq.setHeader('referer', 'https://fortunepurple.com/')
            proxyReq.setHeader('platform', 'WEB')
          })
        },
      },
      // 接口三：设置余额（本地 demo）
      '/api-balance': {
        target: 'http://127.0.0.1:8889',
        changeOrigin: false,
        rewrite: (path) => path.replace(/^\/api-balance/, ''),
      },
      // 接口二：游戏 spin（nexuragaming）
      '/api-spin': {
        target: 'https://betsky.me',
        changeOrigin: true,
        secure: false,
        agent: new https.Agent({
          rejectUnauthorized: false,
          keepAlive: false,
        }),
        rewrite: (path) => path.replace(/^\/api-spin/, ''),
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq) => {
            proxyReq.setHeader('origin', 'https://betsky.me')
            proxyReq.setHeader('referer', 'https://betsky.me/')
          })
        },
      },
    },
  },
})
