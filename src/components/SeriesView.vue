<template>
  <section id="seriesView" class="view" :class="{ show: store.view === 'series' }">
    <div v-for="(dexes, gi) in groups" :key="gi" class="series-item">
      <div class="series-name">{{ groupName(dexes) }}</div>
      <div class="series-members">
        <span v-for="n in dexes" :key="n" class="series-chip">
          <img :src="imgUrl(dexOf(n))" :alt="nameOf(n)" loading="lazy">
          {{ nameOf(n) }}
        </span>
      </div>
      <button @click="practiceSeries(dexes)">练习</button>
      <button @click="onWrong(dexes)">错题{{ wrongCountOf(dexes) ? `(${wrongCountOf(dexes)})` : '' }}</button>
    </div>
  </section>
</template>

<script setup>
import { GROUPS } from '../data/pokedex'
import {
  store,
  groupName,
  dexOf,
  nameOf,
  imgUrl,
  wrongCountOf,
  practiceSeries,
  practiceWrong,
} from '../stores/quiz'

const groups = GROUPS

function onWrong(dexes) {
  if (!practiceWrong(dexes)) {
    alert('这组还没有错题')
  }
}
</script>
