import { reactive } from 'vue'
import { DATA, GROUPS } from '../data/pokedex'

const LS_USER = 'pokedex_user'

/** 按用户区分的存储键 */
function userKey(user, suffix) {
  return `pokedex_${user}_${suffix}`
}

function loadJSON(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

function saveJSON(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val))
  } catch {
    // 忽略存储失败（如隐私模式）
  }
}

function shuffle(arr) {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** 全局响应式状态 */
export const store = reactive({
  user: localStorage.getItem(LS_USER) || null, // 当前登录用户名
  mode: 'order', // order | quiz | wrong | series
  view: 'card', // card | grid | series
  orderIdx: 0,
  quizList: [],
  quizPos: 0,
  show: false,
  showDex: false,
  wrong: [],
  stat: { seen: 0, good: 0 },
  answered: false,
  seriesList: [],
  seriesActive: false,
  showSeries: false, // 右侧进化链面板是否展开
})

/** 读取当前用户的数据 */
export function loadUserData() {
  if (!store.user) return
  store.wrong = loadJSON(userKey(store.user, 'wrong'), [])
  store.stat = loadJSON(userKey(store.user, 'stat'), { seen: 0, good: 0 })
  try {
    store.orderIdx = Math.min(
      DATA.length - 1,
      Math.max(0, parseInt(localStorage.getItem(userKey(store.user, 'idx')) || '0', 10)),
    )
  } catch {
    store.orderIdx = 0
  }
}

/** 登录（用户名仅保存在本地） */
export function login(username) {
  const name = (username || '').trim()
  if (!name) return false
  store.user = name
  try {
    localStorage.setItem(LS_USER, name)
  } catch {
    // ignore
  }
  loadUserData()
  return true
}

/** 退出登录（可切换用户，数据各自独立） */
export function logout() {
  store.user = null
  try {
    localStorage.removeItem(LS_USER)
  } catch {
    // ignore
  }
  store.wrong = []
  store.stat = { seen: 0, good: 0 }
  store.orderIdx = 0
  store.mode = 'order'
  store.view = 'card'
  store.show = false
  store.answered = false
  store.showSeries = false
}

/** 清空当前用户的错题本与统计 */
export function clearData() {
  if (!store.user) return
  store.wrong = []
  store.stat = { seen: 0, good: 0 }
  store.orderIdx = 0
  saveJSON(userKey(store.user, 'wrong'), store.wrong)
  saveJSON(userKey(store.user, 'stat'), store.stat)
  saveJSON(userKey(store.user, 'idx'), 0)
}

// 若本地已有登录用户，恢复其数据
if (store.user) loadUserData()

/** 工具：答案规范化（去空白） */
export function norm(s) {
  return (s || '').replace(/\s+/g, '')
}

/** 图片地址（兼容子路径部署） */
export function imgUrl(dex) {
  return `${import.meta.env.BASE_URL}images/${dex}.png`
}

/** 当前模式的列表 */
export function curList() {
  if (store.mode === 'quiz') return store.quizList
  if (store.mode === 'series') return store.seriesList
  if (store.mode === 'wrong') return DATA.filter((d) => store.wrong.includes(d.dex))
  return DATA
}

export function curIdx() {
  return store.mode === 'order' ? store.orderIdx : store.quizPos
}

export function curItem() {
  const l = curList()
  return l.length ? l[curIdx()] : null
}

export function setIdx(n) {
  if (store.mode === 'order') store.orderIdx = n
  else store.quizPos = n
}

/** 进度信息 */
export function progress() {
  const total = curList().length
  const i = curIdx()
  return {
    cur: total ? i + 1 : 0,
    total,
    pct: total ? Math.round(((i + 1) / total) * 100) : 0,
  }
}

/** 统计文案 */
export function statText() {
  const rate = store.stat.seen ? Math.round((store.stat.good / store.stat.seen) * 100) : 0
  return `错题 ${store.wrong.length} · 已测 ${store.stat.seen} 次 · 记住率 ${rate}%`
}

/** 跳转到指定索引（自动重置答案状态） */
export function go(n) {
  const l = curList()
  if (!l.length) return
  setIdx(Math.min(l.length - 1, Math.max(0, n)))
  store.show = false
  store.answered = false
  saveIndex()
}

export function next() {
  go(curIdx() + 1)
}

export function prev() {
  go(curIdx() - 1)
}

export function toggle() {
  store.show = !store.show
}

/** 点击图片：展开/收起右侧进化链面板 */
export function toggleSeries() {
  store.showSeries = !store.showSeries
}

/** 卡片 / 总览 视图切换（系列视图下不响应） */
export function toggleView() {
  if (store.view === 'series') return
  store.view = store.view === 'card' ? 'grid' : 'card'
}

export function switchView(v) {
  store.view = v
}

/** 切换学习模式 */
export function setMode(m) {
  store.mode = m
  store.show = false
  store.answered = false
  if (m === 'quiz') {
    store.quizList = shuffle(DATA)
    store.quizPos = 0
    store.view = 'card'
  } else if (m === 'wrong') {
    store.quizPos = 0
    store.view = 'card'
  } else if (m === 'series') {
    store.seriesActive = false
    store.seriesList = []
    store.view = 'series'
  } else {
    store.view = 'card'
  }
}

/** 提交答案，返回 true/false；输入为空返回 null */
export function submitAnswer(input) {
  const d = curItem()
  if (!d) return null
  const val = norm(input)
  if (!val) return null
  const ok = val === norm(d.name)
  store.show = true
  store.answered = true
  store.stat.seen++
  if (ok) {
    store.stat.good++
    if (store.mode === 'wrong' || store.mode === 'series') {
      store.wrong = store.wrong.filter((x) => x !== d.dex)
    }
  } else if (!store.wrong.includes(d.dex)) {
    store.wrong.push(d.dex)
  }
  if (store.user) {
    saveJSON(userKey(store.user, 'stat'), store.stat)
    saveJSON(userKey(store.user, 'wrong'), store.wrong)
  }
  return ok
}

/** 按编号跳转 */
export function jump(n) {
  if (n >= 1 && n <= DATA.length) {
    setMode('order')
    go(n - 1)
  }
}

/** 练习整个系列 */
export function practiceSeries(dexes) {
  store.seriesList = shuffle(dexes).map((n) => DATA[parseInt(n, 10) - 1])
  store.quizPos = 0
  store.seriesActive = true
  store.show = false
  store.answered = false
  store.view = 'card'
}

/** 只练习该系列错题，返回是否有错题 */
export function practiceWrong(dexes) {
  const w = dexes.filter((n) => store.wrong.includes(DATA[parseInt(n, 10) - 1].dex))
  if (!w.length) return false
  store.seriesList = shuffle(w).map((n) => DATA[parseInt(n, 10) - 1])
  store.quizPos = 0
  store.seriesActive = true
  store.show = false
  store.answered = false
  store.view = 'card'
  return true
}

/* ---------- 系列 / 网格 辅助 ---------- */

export function groupName(dexes) {
  const first = DATA[parseInt(dexes[0], 10) - 1]
  return (first ? first.name : '') + (dexes.length > 1 ? ' 系列' : '')
}

export function dexOf(n) {
  return DATA[parseInt(n, 10) - 1].dex
}

export function nameOf(n) {
  return DATA[parseInt(n, 10) - 1].name
}

export function wrongCountOf(dexes) {
  return dexes.filter((n) => store.wrong.includes(DATA[parseInt(n, 10) - 1].dex)).length
}

/** 网格单元格是否高亮（当前卡片） */
export function isActiveCell(n) {
  return n - 1 === curIdx()
}

/** 当前宝可梦所在的进化链（编号数组） */
export function currentGroup() {
  const d = curItem()
  if (!d) return []
  const n = parseInt(d.dex, 10)
  return GROUPS.find((group) => group.includes(n)) || []
}

/** 跳转到某个编号（1-151） */
export function goNumber(n) {
  if (n < 1 || n > DATA.length) return
  setMode('order')
  go(n - 1)
}

/* ---------- 持久化 ---------- */

export function saveIndex() {
  if (!store.user) return
  try {
    localStorage.setItem(userKey(store.user, 'idx'), String(store.orderIdx))
  } catch {
    // ignore
  }
}

export { GROUPS }
