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
      // 商户游戏接口，保留完整请求路径
      '/merchant_demo_api/api/v1/game/': {
        target: 'http://192.168.0.27:8889',
        changeOrigin: true,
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
