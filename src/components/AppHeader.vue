<template>
  <header>
    <div class="topbar">
      <div class="title">第一代宝可梦</div>
      <div class="userbox">
        <span class="uname">{{ store.user }}</span>
        <button class="ghost" @click="onClear">清空</button>
        <button class="ghost" @click="logout">退出</button>
        <button @click="toggleView">{{ store.view === 'card' ? '总览' : '背诵' }}</button>
      </div>
    </div>
    <div class="modes">
      <button
        v-for="m in modes"
        :key="m.key"
        :class="{ active: store.mode === m.key }"
        @click="setMode(m.key)"
      >
        {{ m.label }}<template v-if="m.key === 'wrong'"> ({{ store.wrong.length }})</template>
      </button>
    </div>
    <div class="progress">
      <span>编号 <b>{{ prog.cur }}</b> / {{ prog.total }}</span>
      <span>{{ prog.pct }}%</span>
    </div>
    <div class="stat">{{ stat }}</div>
    <div class="bar">
      <div id="bar" :style="{ width: prog.pct + '%' }"></div>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import {
  store,
  setMode,
  toggleView,
  progress,
  statText,
  logout,
  clearData,
} from '../stores/quiz'

const modes = [
  { key: 'order', label: '顺序' },
  { key: 'quiz', label: '随机抽查' },
  { key: 'wrong', label: '错题本' },
  { key: 'series', label: '系列' },
]

const prog = computed(() => progress())
const stat = computed(() => statText())

function onClear() {
  if (confirm('确定清空当前用户的错题本和统计吗？')) clearData()
}
</script>
