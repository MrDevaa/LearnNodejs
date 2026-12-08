// PROJET 08 : Copieur de gros fichiers avec barre de progression
//
// Usage :
//   node 08-buffer-streams/projet/copieur.js --demo
//   node 08-buffer-streams/projet/copieur.js <source> <destination>
//
// Notions : createReadStream, Transform (pour mesurer), pipeline, stat, backpressure
// (C'est la version "pro" du copy.js de l'ancienne version de ce dépôt.)

import fs from 'node:fs';
import { stat, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { randomBytes } from 'node:crypto';
import { parseArgs } from 'node:util';

const formatTaille = (o) => (o > 1024 ** 2 ? `${(o / 1024 ** 2).toFixed(1)} Mo` : `${(o / 1024).toFixed(0)} Ko`);

// Un Transform qui laisse passer les données sans les modifier, mais compte les octets
function suiviProgression(tailleTotale) {
  let copie = 0;
  const debut = Date.now();
  let dernierAffichage = 0;

  const afficher = () => {
    const pourcent = tailleTotale ? copie / tailleTotale : 1;
    const secondes = (Date.now() - debut) / 1000 || 0.001;
    const vitesse = copie / secondes;
    const barre = '█'.repeat(Math.round(pourcent * 30)).padEnd(30, '░');
    process.stdout.write(
      `\r${barre} ${(pourcent * 100).toFixed(1).padStart(5)} %  ${formatTaille(copie)} / ${formatTaille(tailleTotale)}  ${formatTaille(vitesse)}/s `,
    );
  };

  return new Transform({
    transform(chunk, _enc, callback) {
      copie += chunk.length;
      if (Date.now() - dernierAffichage > 100) {
        afficher();
        dernierAffichage = Date.now();
      }
      callback(null, chunk);
    },
    flush(callback) {
      afficher();
      process.stdout.write('\n');
      callback();
    },
  });
}

async function copier(source, destination) {
  const { size } = await stat(source);
  console.log(`Copie de ${source}\n   vers ${destination} (${formatTaille(size)})\n`);
  await pipeline(
    fs.createReadStream(source, { highWaterMark: 1024 * 1024 }), // morceaux de 1 Mo
    suiviProgression(size),
    fs.createWriteStream(destination),
  );
  console.log('✅ Copie terminée');
}

async function creerFichierDemo() {
  const dossier = join(import.meta.dirname, 'tmp');
  await mkdir(dossier, { recursive: true });
  const chemin = join(dossier, 'demo-200mo.bin');
  console.log('Création d\'un fichier de démo de 200 Mo...');
  const ecriture = fs.createWriteStream(chemin);
  await pipeline(
    async function* () {
      for (let i = 0; i < 200; i++) yield randomBytes(1024 * 1024);
    },
    ecriture,
  );
  return chemin;
}

const { values, positionals } = parseArgs({ options: { demo: { type: 'boolean' } }, allowPositionals: true });

try {
  if (values.demo) {
    const source = await creerFichierDemo();
    await copier(source, source.replace('.bin', '-copie.bin'));
  } else if (positionals.length === 2) {
    await copier(positionals[0], positionals[1]);
  } else {
    console.log('Usage : node copieur.js <source> <destination>  |  node copieur.js --demo');
    process.exitCode = 1;
  }
} catch (err) {
  console.error(`\n❌ Échec : ${err.message}`);
  process.exitCode = 1;
}
