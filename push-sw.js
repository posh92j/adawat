/* Loaded into the generated service worker (vite.config.ts → workbox.importScripts).
   Shows reminders pushed by the cloud worker, and handles «تم تذكيري» on a notification. */

self.addEventListener('push', (event) => {
  let d = {}
  try {
    d = event.data ? event.data.json() : {}
  } catch {
    d = { title: 'تذكير', body: event.data ? event.data.text() : '' }
  }
  event.waitUntil(
    (async () => {
      await self.registration.showNotification(d.title || 'تذكير من أدوات المساعد', {
        body: d.body || '',
        tag: d.key || undefined,
        data: d,
        dir: 'rtl',
        lang: 'ar',
        icon: 'icon-512.png',
        requireInteraction: true,
        actions: d.key ? [{ action: 'ack', title: '✅ تم تذكيري' }] : [],
      })
      if (typeof d.badge === 'number' && self.navigator && self.navigator.setAppBadge) {
        await self.navigator.setAppBadge(d.badge).catch(() => {})
      }
    })(),
  )
})

async function openApp(url) {
  const target = new URL(url || '', self.registration.scope).href
  const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
  for (const w of wins) {
    if (w.url.startsWith(self.registration.scope)) {
      await w.focus()
      if ('navigate' in w) await w.navigate(target).catch(() => {})
      return
    }
  }
  await self.clients.openWindow(target)
}

self.addEventListener('notificationclick', (event) => {
  const d = event.notification.data || {}
  event.notification.close()
  if (event.action === 'ack') {
    event.waitUntil(
      (async () => {
        // a notification from the cloud carries its own signed link; a local one tells the open app
        if (d.ackUrl) await fetch(d.ackUrl, { method: 'POST' }).catch(() => {})
        const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
        for (const w of wins) w.postMessage({ type: 'adawat:ack', key: d.key })
      })(),
    )
    return
  }
  event.waitUntil(openApp(d.url))
})
