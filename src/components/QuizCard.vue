<template>
  <section id="cardView" class="view" :class="{ show: store.view === 'card' }">
    <div class="card-layout">
      <div class="card">
        <div class="img-wrap">
          <img v-if="item" :src="imgUrl(item.dex)" :alt="item.name" @click="toggleSeries">
        </div>
        <div class="dex">{{ dexText }}</div>
        <div class="name" :class="{ 'hidden-answer': nameHidden }">{{ nameText }}</div>
        <div class="hint">{{ hintText }}</div>
        <div class="controls">
          <button @click="prev">← 上一张</button>
          <button class="primary" @click="toggle">{{ store.show ? '隐藏答案' : '显示答案' }}</button>
          <button @click="next">下一张 →</button>
          <button v-show="store.mode === 'series'" @click="backToSeries">← 返回系列</button>
        </div>
        <div class="answer-row" :class="{ hidden: !item }">
          <input
            id="answerInput"
            v-model="answer"
            type="text"
            placeholder="输入名字，回车提交"
            autocomplete="off"
            @keydown.enter="onEnter"
          >
          <button id="submitBtn" class="primary" @click="submit">提交</button>
        </div>
        <div class="verdict" :class="verdictClass">{{ verdict.text }}</div>
        <div class="jump">
          <input
            v-model.number="jumpNum"
            type="number"
            min="1"
            max="151"
            placeholder="1-151"
            @keydown.enter="doJump"
          >
          <button @click="doJump">跳转</button>
          <label class="chk">
            <input v-model="store.showDex" type="checkbox"> 显示编号
          </label>
        </div>
      </div>
      <SeriesPanel v-if="store.showSeries && group.length" />
    </div>
  </section>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import {
  store,
  curItem,
  imgUrl,
  toggle,
  toggleSeries,
  prev,
  next,
  setMode,
  submitAnswer,
  jump,
  currentGroup,
} from '../stores/quiz'
import SeriesPanel from './SeriesPanel.vue'

const answer = ref('')
const jumpNum = ref(null)
const verdict = ref({ text: '', ok: false })
const advancing = ref(false) // 答对后正在自动跳转

const item = computed(() => curItem())
const group = computed(() => currentGroup())

const dexText = computed(() => {
  const d = item.value
  if (!d) return '#---'
  return store.mode === 'order' || store.showDex ? '#' + d.dex : '#???'
})

const nameText = computed(() => {
  const d = item.value
  if (!d) return store.mode === 'wrong' ? '错题本是空的' : '没有题目'
  return store.show ? d.name : '？'
})

const nameHidden = computed(() => !!item.value && !store.show)

const hintText = computed(() => {
  if (store.mode === 'order') return '输入名字自测 · 答错进错题本 · 点击图片看进化链 · G 总览'
  if (store.mode === 'series') return '系列练习：输入名字 · 答错进错题本 · 点「← 返回系列」换一组'
  return '输入名字后回车提交 · 答错的自动进错题本'
})

const verdictClass = computed(() => {
  if (!verdict.value.text) return 'verdict'
  return 'verdict ' + (verdict.value.ok ? 'ok' : 'bad')
})

// 切换卡片时清空输入与判定
watch(item, () => {
  answer.value = ''
  verdict.value = { text: '', ok: false }
})

function submit() {
  if (advancing.value) return
  const ok = submitAnswer(answer.value)
  if (ok === null) return
  verdict.value = { text: ok ? '✓ 正确' : '✗ 正确答案：' + item.value.name, ok }
  if (ok) {
    // 答对：短暂显示正确后自动下一张
    advancing.value = true
    setTimeout(() => {
      advancing.value = false
      next()
    }, 600)
  }
}

function onEnter() {
  if (advancing.value) return
  if (store.answered) next()
  else submit()
}

function doJump() {
  if (jumpNum.value) jump(jumpNum.value)
  jumpNum.value = null
}

function backToSeries() {
  setMode('series')
}
</script>
