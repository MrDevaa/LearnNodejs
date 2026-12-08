// PROJET 04 : Rangeur de fichiers automatique
//
// Range les fichiers d'un dossier dans des sous-dossiers selon leur type :
//   photo.jpg -> Images/photo.jpg, rapport.pdf -> Documents/rapport.pdf ...
//
// Usage :
//   node 04-fs/projet/rangeur.js --demo          (crée un dossier de test et le range)
//   node 04-fs/projet/rangeur.js <dossier>
//
// Notions : readdir, stat, mkdir, rename, path.extname, gestion des collisions

import fs from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';

const CATEGORIES = {
  Images: ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'],
  Documents: ['.pdf', '.doc', '.docx', '.txt', '.md', '.xlsx'],
  Videos: ['.mp4', '.mkv', '.avi', '.mov'],
  Musique: ['.mp3', '.wav', '.flac'],
  Code: ['.js', '.ts', '.mjs', '.cjs', '.html', '.css', '.json'],
  Archives: ['.zip', '.rar', '.7z', '.tar', '.gz'],
};

function categorieDe(fichier) {
  const ext = path.extname(fichier).toLowerCase();
  for (const [categorie, extensions] of Object.entries(CATEGORIES)) {
    if (extensions.includes(ext)) return categorie;
  }
  return 'Autres';
}

// Si "photo.jpg" existe déjà dans la destination -> "photo (1).jpg"
async function cheminLibre(destination) {
  const { dir, name, ext } = path.parse(destination);
  let candidat = destination;
  for (let i = 1; ; i++) {
    try {
      await fs.access(candidat);
      candidat = path.join(dir, `${name} (${i})${ext}`);
    } catch {
      return candidat;
    }
  }
}

async function ranger(dossier) {
  const entrees = await fs.readdir(dossier, { withFileTypes: true });
  const bilan = {};

  for (const entree of entrees) {
    if (!entree.isFile()) continue; // on ignore les sous-dossiers
    const categorie = categorieDe(entree.name);
    const dossierCible = path.join(dossier, categorie);
    await fs.mkdir(dossierCible, { recursive: true });

    const destination = await cheminLibre(path.join(dossierCible, entree.name));
    await fs.rename(path.join(dossier, entree.name), destination);
    bilan[categorie] = (bilan[categorie] ?? 0) + 1;
    console.log(`  ${entree.name}  →  ${categorie}/${path.basename(destination)}`);
  }
  return bilan;
}

async function creerDemo() {
  const dossier = path.join(import.meta.dirname, '..', 'tmp', 'a-ranger');
  await fs.rm(dossier, { recursive: true, force: true });
  await fs.mkdir(dossier, { recursive: true });
  const fichiers = ['vacances.jpg', 'cv.pdf', 'film.mp4', 'app.js', 'server.ts',
    'chanson.mp3', 'backup.zip', 'notes.txt', 'logo.png', 'inconnu.xyz'];
  for (const f of fichiers) await fs.writeFile(path.join(dossier, f), `contenu de ${f}`);
  return dossier;
}

const { values, positionals } = parseArgs({
  options: { demo: { type: 'boolean' } },
  allowPositionals: true,
});

const dossier = values.demo ? await creerDemo() : positionals[0];
if (!dossier) {
  console.error('Usage : node rangeur.js <dossier>   ou   node rangeur.js --demo');
  process.exit(1);
}

console.log(`📂 Rangement de ${dossier}\n`);
const bilan = await ranger(path.resolve(dossier));
console.log('\nBilan :');
console.table(bilan);
