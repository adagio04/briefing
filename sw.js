/* Briefing Diario — service worker para notificaciones push */
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function(e){
  var d = {};
  try { d = e.data ? e.data.json() : {}; }
  catch (_) { d = { body: (e.data && e.data.text()) || '' }; }
  var title = d.title || 'Briefing Diario';
  var opts = {
    body: d.body || '',
    icon: 'apple-touch-icon.png',
    badge: 'apple-touch-icon.png',
    data: { url: d.url || './' },
    tag: d.tag || 'briefing',
    renotify: !!d.tag
  };
  e.waitUntil(self.registration.showNotification(title, opts));
});

/* al tocar: si la app ya está abierta, le dice a dónde ir (p. ej. ?a=work → bloque
   de Trabajo con la pregunta de "¿sigues?"); si no, la abre en esa URL */
self.addEventListener('notificationclick', function(e){
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(cl){
    for (var i = 0; i < cl.length; i++){
      if ('focus' in cl[i]) { try { cl[i].postMessage({ type: 'nav', url: url }); } catch (_) {} return cl[i].focus(); }
    }
    if (self.clients.openWindow) return self.clients.openWindow(url);
  }));
});
