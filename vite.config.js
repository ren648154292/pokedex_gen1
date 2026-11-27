import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// base 使用相对路径，同时兼容 GitHub Pages 子路径（/pokedex_gen1/）
// 和 Cloudflare Pages 根路径（/）
export default defineConfig({
  base: './',
  plugins: [vue()],
})
