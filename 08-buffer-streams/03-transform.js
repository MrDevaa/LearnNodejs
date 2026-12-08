// Lancer : node 08-buffer-streams/03-transform.js
// Ou en pipe : echo "bonjour le monde" | node 08-buffer-streams/03-transform.js --stdin

import { Transform, Readable, Writable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

// --- Transform 1 : mettre en majuscules ---
const majuscules = () =>
  new Transform({
    transform(chunk, _encoding, callback) {
      callback(null, chunk.toString().toUpperCase()); // (erreur, données transformées)
    },
  });

// --- Transform 2 : découper en lignes (un chunk peut couper une ligne en deux !) ---
class DecoupeurDeLignes extends Transform {
  #reste = '';
  constructor() {
    super({ readableObjectMode: true }); // on émet des objets (chaînes), pas des Buffers
  }
  _transform(chunk, _enc, callback) {
    const lignes = (this.#reste + chunk).split('\n');
    this.#reste = lignes.pop(); // la dernière ligne est peut-être incomplète
    for (const ligne of lignes) this.push(ligne);
    callback();
  }
  _flush(callback) {
    if (this.#reste) this.push(this.#reste); // appelé à la fin du flux
    callback();
  }
}

// --- Transform 3 : CSV -> objets JSON ---
const csvVersObjet = () => {
  let entetes = null;
  return new Transform({
    objectMode: true,
    transform(ligne, _enc, callback) {
      const cellules = ligne.split(',');
      if (!entetes) {
        entetes = cellules;
        return callback();
      }
      callback(null, Object.fromEntries(entetes.map((e, i) => [e, cellules[i]])));
    },
  });
};

// --- Writable personnalisé : collecte les objets ---
const collecte = [];
const collecteur = new Writable({
  objectMode: true,
  write(objet, _enc, callback) {
    collecte.push(objet);
    callback();
  },
});

if (process.argv.includes('--stdin')) {
  await pipeline(process.stdin, majuscules(), process.stdout);
} else {
  // Source simulée qui envoie le CSV en morceaux coupés n'importe où
  const csv = 'nom,langage,annees\nAna,JavaScript,5\nBob,Node.js,10\nChloé,TypeScript,3';
  const morceaux = csv.match(/.{1,7}/gs); // morceaux de 7 caractères
  console.log('Morceaux reçus :', morceaux);

  await pipeline(Readable.from(morceaux), new DecoupeurDeLignes(), csvVersObjet(), collecteur);
  console.table(collecte);

  await pipeline(Readable.from(['texte en minuscules\n']), majuscules(), process.stdout);
}
