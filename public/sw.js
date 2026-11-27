/* 第一代宝可梦 - Service Worker：资源缓存，二次访问秒开 */
const CACHE = 'pokedex-v2'

self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)

  // HTML：始终以网络为准（不缓存，保证拿到最新版本）
  const isHtml =
    url.pathname.endsWith('.html') || url.pathname === '/' || url.pathname.endsWith('/')
  if (isHtml) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          // 更新 HTML 时清理整份资源缓存，避免新旧混杂
          if (res.ok) {
            caches
              .keys()
              .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
          }
          return res
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html'))),
    )
    return
  }

  // 带 hash 的 JS/CSS 与图片：缓存优先
  const isAsset = url.pathname.includes('/assets/') || url.pathname.includes('/images/')
  if (isAsset) {
    e.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone()
              caches.open(CACHE).then((c) => c.put(req, copy))
            }
            return res
          }),
      ),
    )
    return
  }

  // 其他：网络优先
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && url.origin === location.origin) {
          const copy = res.clone()
          caches.open(CACHE).then((c) => c.put(req, copy))
        }
        return res
      })
      .catch(() => caches.match(req)),
  )
})
