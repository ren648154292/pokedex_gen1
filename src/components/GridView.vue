<template>
  <section id="gridView" class="view" :class="{ show: store.view === 'grid' }">
    <div v-for="(dexes, gi) in groups" :key="gi" class="group">
      <div class="group-title">{{ groupName(dexes) }}</div>
      <div class="grid">
        <div
          v-for="n in dexes"
          :key="n"
          class="cell"
          :class="{ active: isActiveCell(n) }"
          @click="goCell(n)"
        >
          <img :src="imgUrl(dexOf(n))" :alt="nameOf(n)" loading="lazy">
          <div class="cd">#{{ dexOf(n) }}</div>
          <div class="cn">{{ nameOf(n) }}</div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { GROUPS } from '../data/pokedex'
import {
  store,
  setMode,
  go,
  groupName,
  dexOf,
  nameOf,
  imgUrl,
  isActiveCell,
} from '../stores/quiz'

const groups = GROUPS

function goCell(n) {
  setMode('order')
  go(n - 1)
}
</script>
