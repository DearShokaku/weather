import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      // 和风天气企业版API代理（使用用户提供的自定义域名）
      // 用户的API host是: j6759h6e48.re.qweatherapi.com
      '/qweather': {
        target: 'https://j6759h6e48.re.qweatherapi.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/qweather/, ''),
      },
      // IP定位服务代理（如果需要）
      '/ipapi': {
        target: 'https://ipapi.co',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/ipapi/, ''),
      },
    },
  },
})
