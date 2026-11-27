<template>
  <aside class="series-panel">
    <div class="sp-head">
      <span class="sp-title">进化链</span>
      <button class="sp-close" title="收起" @click="toggleSeries">×</button>
    </div>
    <div class="sp-list">
      <div
        v-for="n in group"
        :key="n"
        class="sp-item"
        :class="{ active: n === currentNumber }"
        @click="goNumber(n)"
      >
        <img :src="imgUrl(dexOf(n))" :alt="nameOf(n)" loading="lazy">
        <div class="sp-info">
          <div class="sp-dex">#{{ dexOf(n) }}</div>
          <div class="sp-name">{{ nameOf(n) }}</div>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { computed } from 'vue'
import {
  store,
  curItem,
  currentGroup,
  toggleSeries,
  goNumber,
  dexOf,
  nameOf,
  imgUrl,
} from '../stores/quiz'

const group = computed(() => currentGroup())

const currentNumber = computed(() => {
  const d = curItem()
  return d ? parseInt(d.dex, 10) : 0
})
</script>
