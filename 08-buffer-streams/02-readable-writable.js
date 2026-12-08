// Lancer : node 08-buffer-streams/02-readable-writable.js

import fs from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { once } from 'node:events';
import { Readable } from 'node:stream';

const dossier = join(import.meta.dirname, 'tmp');
await mkdir(dossier, { recursive: true });
const fichier = join(dossier, 'journal.log');

// --- 1) Écrire avec un Writable stream ---
const ecriture = fs.createWriteStream(fichier);
for (let i = 1; i <= 10_000; i++) {
  const niveau = i % 100 === 0 ? 'ERROR' : 'INFO';
  // write renvoie false si le tampon interne est plein (backpressure)
  if (!ecriture.write(`${new Date().toISOString()} ${niveau} message n°${i}\n`)) {
    await once(ecriture, 'drain'); // on attend que le tampon se vide
  }
}
ecriture.end();
await once(ecriture, 'finish');
console.log('Fichier écrit :', fs.statSync(fichier).size, 'octets');

// --- 2) Lire par morceaux (chunks) ---
let morceaux = 0;
for await (const chunk of fs.createReadStream(fichier, { highWaterMark: 16 * 1024 })) {
  morceaux++; // chaque chunk est un Buffer de 16 Ko max
}
console.log('Lu en', morceaux, 'morceaux de 16 Ko');

// --- 3) Lire ligne par ligne (fichiers énormes, logs, CSV) ---
const lignes = createInterface({ input: fs.createReadStream(fichier), crlfDelay: Infinity });
let erreurs = 0;
for await (const ligne of lignes) {
  if (ligne.includes('ERROR')) erreurs++;
}
console.log('Lignes ERROR trouvées :', erreurs);

// --- 4) Les événements d'un Readable ---
const lecture = fs.createReadStream(fichier, { encoding: 'utf8', start: 0, end: 99 });
lecture.on('data', (chunk) => console.log('data :', JSON.stringify(chunk.slice(0, 60)) + '…'));
lecture.on('end', () => console.log('end : lecture terminée'));
lecture.on('error', (err) => console.error('error :', err.message));
await once(lecture, 'close');

// --- 5) Readable.from + méthodes fonctionnelles (map, filter, toArray...) ---
const resultat = await Readable.from([1, 2, 3, 4, 5, 6])
  .filter((n) => n % 2 === 0)
  .map((n) => n * 10)
  .toArray();
console.log('Readable.from().filter().map() :', resultat);
