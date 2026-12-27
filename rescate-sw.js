/**
 * Lo carga el service worker (pwa.config.ts → importScripts). Una versión nueva espera a que la app abierta la ponga (services/updates.ts).
 * Las versiones de antes solo sabían avisar en el mapa: quien se quedaba atascado antes de llegar no se actualizaba nunca.
 * Por eso, al instalarse pregunta: si ninguna app abierta contesta, es de aquellas y no espera (entra al recargar).
 */
self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const open = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const answers = open.map((client) => new Promise((done) => {
      const { port1, port2 } = new MessageChannel();
      port1.onmessage = () => done(true);
      setTimeout(() => done(false), 10000);
      client.postMessage({ type: 'SABES_ACTUALIZARTE' }, [port2]);
    }));
    if (!(await Promise.all(answers)).includes(true)) await self.skipWaiting();
  })());
});
