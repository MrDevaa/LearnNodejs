// Lancer : node 04-fs/04-watch.js
// Puis crée / modifie / supprime des fichiers dans 04-fs/tmp/ . Ctrl+C pour arrêter.

import { watch, mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const dossier = join(import.meta.dirname, 'tmp');
await mkdir(dossier, { recursive: true });

console.log(`👀 Surveillance de ${dossier} (s'arrête seule après 60 s)`);

// Le AbortController permet d'arrêter la surveillance proprement
const controleur = new AbortController();
setTimeout(() => controleur.abort(), 60_000);

try {
  // watch renvoie un itérateur asynchrone d'événements
  for await (const evenement of watch(dossier, { signal: controleur.signal })) {
    // eventType : 'rename' (création/suppression) ou 'change' (modification)
    console.log(`[${new Date().toLocaleTimeString('fr-FR')}] ${evenement.eventType} -> ${evenement.filename}`);
  }
} catch (err) {
  if (err.name === 'AbortError') console.log('Surveillance arrêtée');
  else throw err;
}
