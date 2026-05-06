const CACHE_NAME = 'renew-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/style.css',
  '/app.js',
  '/quotes.js',
  '/icon.svg',
  '/manifest.json',
];

// Install: cache all app shell assets
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// Activate: clean old caches
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
  scheduleNotifications();
});

// Fetch: cache-first strategy
self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((cached) => cached || fetch(e.request))
  );
});

// Push: handle incoming push messages
self.addEventListener('push', (e) => {
  const data = e.data ? e.data.json() : { title: 'ReNew', body: 'Time to check in on your recovery journey.' };
  e.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/icon.svg',
      badge: '/icon.svg',
      tag: data.tag || 'renew-notification',
      data: { url: data.url || '/' },
      actions: [
        { action: 'open', title: '✅ Open App' },
        { action: 'dismiss', title: 'Later' },
      ],
      vibrate: [200, 100, 200],
    })
  );
});

// Notification click
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  if (e.action === 'dismiss') return;
  const url = e.notification.data?.url || '/';
  e.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          client.navigate(url);
          return client.focus();
        }
      }
      return clients.openWindow(url);
    })
  );
});

// Message from main thread (schedule notification)
self.addEventListener('message', (e) => {
  if (e.data?.type === 'SCHEDULE_NOTIFICATION') {
    const { delay, title, body, tag, url } = e.data;
    setTimeout(() => {
      self.registration.showNotification(title, {
        body,
        icon: '/icon.svg',
        tag: tag || 'renew-reminder',
        data: { url: url || '/' },
        vibrate: [200, 100, 200],
      });
    }, delay);
  }
});

function scheduleNotifications() {
  // Morning and evening notifications are scheduled from the main app
  // This function is a hook for future server-push integration
}
