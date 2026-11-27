<template>
  <LoginView v-if="!store.user" />
  <template v-else>
    <AppHeader />
    <main>
      <QuizCard v-if="store.view === 'card'" />
      <GridView v-else-if="store.view === 'grid'" />
      <SeriesView v-else />
    </main>
    <Preloader />
  </template>
</template>

<script setup>
import { onMounted, onUnmounted, watch } from 'vue'
import AppHeader from './components/AppHeader.vue'
import QuizCard from './components/QuizCard.vue'
import GridView from './components/GridView.vue'
import SeriesView from './components/SeriesView.vue'
import LoginView from './components/LoginView.vue'
import Preloader from './components/Preloader.vue'
import { store, toggleView, next, prev, toggle, go, curList, curItem } from './stores/quiz'

function onKeydown(e) {
  if (e.target.tagName === 'INPUT') return
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown') {
    e.preventDefault()
    next()
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') {
    e.preventDefault()
    prev()
  } else if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault()
    toggle()
  } else if (e.key === 'Home') {
    e.preventDefault()
    go(0)
  } else if (e.key === 'End') {
    e.preventDefault()
    go(curList().length - 1)
  } else if (e.key.toLowerCase() === 'g') {
    toggleView()
  }
}

// 同步浏览器标签标题
watch(
  () => (curItem() ? `${curItem().dex}|${store.show}` : ''),
  () => {
    const d = curItem()
    document.title = d
      ? `#${d.dex} ${store.show ? d.name : '???'} · 第一代宝可梦`
      : '第一代宝可梦'
  },
  { immediate: true },
)

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>
