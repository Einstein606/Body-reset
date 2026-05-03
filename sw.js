const CACHE_NAME = 'body-reset-v1';
const ASSETS = ['/', '/index.html', '/manifest.json'];

// Install
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// Activate
self.addEventListener('activate', e => {
  e.waitUntil(clients.claim());
});

// Fetch (offline support)
self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request))
  );
});

// Notification scheduling
let scheduledTimers = [];

self.addEventListener('message', e => {
  if (e.data.type === 'SCHEDULE_NOTIFS') {
    // Clear existing timers
    scheduledTimers.forEach(t => clearTimeout(t));
    scheduledTimers = [];

    e.data.notifications.forEach(n => {
      scheduleDaily(n);
    });
  }
});

function scheduleDaily(notif) {
  const now = new Date();
  const next = new Date();
  next.setHours(notif.hour, notif.min, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);

  const delay = next.getTime() - now.getTime();

  const timer = setTimeout(() => {
    self.registration.showNotification('💪 BODY RESET', {
      body: notif.emoji + ' ' + notif.name,
      icon: '/icon.png',
      badge: '/icon.png',
      tag: notif.id,
      vibrate: [200, 100, 200],
      data: { url: '/' }
    });
    // Re-schedule for next day
    scheduleDaily(notif);
  }, delay);

  scheduledTimers.push(timer);
}

// Notification click
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(
    clients.matchAll({ type: 'window' }).then(list => {
      if (list.length > 0) return list[0].focus();
      return clients.openWindow('/');
    })
  );
});
