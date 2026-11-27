<template>
  <div v-if="loading" class="preloader">
    <div class="pl-title">首次使用，正在预载 151 张图片…</div>
    <div class="pl-bar">
      <div class="pl-fill" :style="{ width: pct + '%' }"></div>
    </div>
    <div class="pl-text">{{ done }} / {{ total }}（{{ pct }}%）· 完成后本设备秒开</div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const CACHE_NAME = 'pokedex-v2'
const LS_KEY = 'pokedex_precached_v2'
const TOTAL = 151
const CONCURRENCY = 6

const loading = ref(false)
const done = ref(0)
const pct = ref(0)
const total = TOTAL

function imgUrl(dex) {
  return `${import.meta.env.BASE_URL}images/${dex}.png`
}

onMounted(async () => {
  // 已预载过则直接进入
  try {
    if (localStorage.getItem(LS_KEY)) return
  } catch {
    // ignore
  }

  loading.value = true
  const cache = await caches.open(CACHE_NAME)
  let next = 1

  async function worker() {
    while (next <= TOTAL) {
      const n = next++
      const url = imgUrl(String(n).padStart(4, '0'))
      try {
        if (!(await cache.match(url))) {
          const res = await fetch(url)
          if (res.ok) await cache.put(url, res)
        }
      } catch {
        // 单张失败忽略，Service Worker 运行时会补
      }
      done.value += 1
      pct.value = Math.round((done.value / TOTAL) * 100)
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, worker))

  try {
    localStorage.setItem(LS_KEY, '1')
  } catch {
    // ignore
  }
  loading.value = false
})
</script>
