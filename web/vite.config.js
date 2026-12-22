import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import vuetify from 'vite-plugin-vuetify'

// Read only by the dev server, so it has no VITE_ prefix and never reaches the browser.
// .env.local is loaded in every mode; the proxy exists only in development.
const root = fileURLToPath(new URL('.', import.meta.url))
const env = loadEnv('development', root, 'API_')
// `||`, not `??`: the line copied from .env.example is an empty string.
const apiTarget = env.API_PROXY_TARGET || 'http://localhost:3000'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vuetify(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    proxy: { '/api': apiTarget },
  },
})
