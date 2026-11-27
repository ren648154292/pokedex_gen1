<template>
  <div class="login-wrap">
    <div class="login-card">
      <h1 class="login-title">第一代宝可梦</h1>
      <p class="login-sub">输入用户名开始背诵 · 数据仅保存在本机</p>
      <input
        v-model="name"
        class="login-input"
        type="text"
        placeholder="用户名"
        maxlength="20"
        autocomplete="off"
        @keydown.enter="go"
      >
      <button class="login-btn primary" @click="go">进入</button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { login } from '../stores/quiz'

const name = ref('')

function go() {
  if (!name.value.trim()) return
  login(name.value)
}
</script>
