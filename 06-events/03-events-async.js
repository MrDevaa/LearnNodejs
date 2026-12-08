// Lancer : node 06-events/03-events-async.js

import { EventEmitter, once, on } from 'node:events';
import { setTimeout as attendre } from 'node:timers/promises';

const capteur = new EventEmitter();

// --- 1) await once : attendre UN événement comme une Promise ---
setTimeout(() => capteur.emit('pret', { version: '1.0' }), 200);
const [infos] = await once(capteur, 'pret'); // renvoie le tableau des arguments
console.log('Capteur prêt :', infos);

// --- 2) for await ... on : traiter un flux d'événements ---
const controleur = new AbortController();

(async () => {
  for (const temp of [19.5, 20.1, 21.3, 22.8]) {
    await attendre(100);
    capteur.emit('mesure', temp);
  }
  controleur.abort(); // arrête la boucle for await
})();

try {
  for await (const [temperature] of on(capteur, 'mesure', { signal: controleur.signal })) {
    console.log(`🌡 Mesure : ${temperature} °C`);
  }
} catch (err) {
  if (err.name !== 'AbortError') throw err;
}
console.log('Fin des mesures');

// --- 3) EventTarget : la version "navigateur" (aussi dispo dans Node) ---
const cible = new EventTarget();
cible.addEventListener('message', (e) => console.log('EventTarget reçoit :', e.detail));
cible.dispatchEvent(new CustomEvent('message', { detail: 'Salut depuis CustomEvent' }));

// --- 4) Fuite mémoire : limite d'écouteurs ---
// Au-delà de 10 écouteurs pour un même événement, Node affiche un avertissement.
// Si c'est voulu : emetteur.setMaxListeners(50)
console.log('Max listeners par défaut :', EventEmitter.defaultMaxListeners);
