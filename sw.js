// Service worker Push-Up — à placer à la racine du site, au même niveau que le fichier .html
// (le scope d'enregistrement suit l'emplacement de ce fichier).

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Reçoit la notification envoyée par le serveur (voir notifications-server-addon.js)
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { title: 'Push-Up', body: event.data ? event.data.text() : '' };
  }

  const title = data.title || 'Push-Up';
  const options = {
    body: data.body || '',
    icon: data.icon || 'logo.jpg',
    badge: data.badge || 'logo.jpg',
    vibrate: [200, 100, 200],
    data: { url: data.url || '/' }
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

// Ouvre (ou remet au premier plan) l'app quand on tape sur la notification
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  // BUGFIX : l'application est servie sous /Push-up/ ; une adresse '/' ouvrait la racine du domaine, hors de l'application.
  // On résout donc l'adresse par rapport au périmètre du service worker, et on ne réactive qu'une fenêtre de l'application.
  const scope = self.registration.scope;
  const requested = event.notification.data && event.notification.data.url;
  const targetUrl = new URL(requested && requested !== '/' ? requested : './', scope).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.startsWith(scope) && 'focus' in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })
  );
});
