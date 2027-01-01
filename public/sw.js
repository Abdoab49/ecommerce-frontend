self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let payload = {};

  if (event.data) {
    try {
      payload = event.data.json();
    } catch {
      payload = { body: event.data.text() };
    }
  }

  const title = payload.title || 'Commande jdida - LANADA';
  const payloadData =
    payload.data && typeof payload.data === 'object' ? payload.data : {};

  const options = {
    body: payload.body || 'Twaslat commande jdida.',
    icon: payload.icon || '/Assets/logo1.png',
    badge: payload.badge || '/Assets/logo1.png',
    tag: payload.tag || 'lanada-new-order',
    renotify: true,
    data: {
      ...payloadData,
      url: payload.url || payloadData.url || '/admin',
    },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const data = event.notification.data || {};
  let targetUrl = new URL(data.url || '/admin', self.location.origin);

  if (targetUrl.origin !== self.location.origin) {
    targetUrl = new URL('/admin', self.location.origin);
  }

  event.waitUntil(
    (async () => {
      const windowClients = await self.clients.matchAll({
        type: 'window',
        includeUncontrolled: true,
      });

      for (const client of windowClients) {
        if (new URL(client.url).origin === self.location.origin) {
          if (typeof client.navigate === 'function') {
            await client.navigate(targetUrl.href);
          }

          await client.focus();
          return;
        }
      }

      await self.clients.openWindow(targetUrl.href);
    })()
  );
});