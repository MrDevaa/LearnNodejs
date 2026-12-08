// Lancer : node 04-fs/01-lire-ecrire.js

import fs from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const dossier = join(import.meta.dirname, 'tmp');
await fs.mkdir(dossier, { recursive: true });
const fichier = join(dossier, 'notes.txt');

// --- Écrire (crée ou écrase) ---
await fs.writeFile(fichier, 'Ligne 1\n');
// --- Ajouter à la fin ---
await fs.appendFile(fichier, 'Ligne 2\n');
await fs.appendFile(fichier, 'Ligne 3\n');

// --- Lire ---
const contenu = await fs.readFile(fichier, 'utf8'); // sans 'utf8' -> Buffer
console.log('Contenu :\n' + contenu);
console.log('Nombre de lignes :', contenu.trim().split('\n').length);

// --- Version synchrone (bloquante) : OK pour un script ou la config au démarrage ---
const sync = readFileSync(fichier, 'utf8');
console.log('Lu en synchrone :', sync.length, 'caractères');

// --- JSON : écrire et relire un objet ---
const fichierJson = join(dossier, 'utilisateur.json');
const utilisateur = { nom: 'Ana', langages: ['js', 'ts'], actif: true };
await fs.writeFile(fichierJson, JSON.stringify(utilisateur, null, 2));
const relu = JSON.parse(await fs.readFile(fichierJson, 'utf8'));
console.log('JSON relu :', relu);

// --- Gérer une erreur ---
try {
  await fs.readFile(join(dossier, 'nexiste-pas.txt'), 'utf8');
} catch (err) {
  console.log(`Erreur attendue : ${err.code} -> ${err.message}`);
}

// --- Copier, renommer, supprimer ---
const copie = join(dossier, 'notes-copie.txt');
await fs.copyFile(fichier, copie);
await fs.rename(copie, join(dossier, 'notes-renomme.txt'));
await fs.rm(join(dossier, 'notes-renomme.txt'));
console.log('Copie → renommage → suppression : OK');

// --- Lire avec un FileHandle (contrôle fin, à fermer !) ---
// "await using" ferme automatiquement le fichier à la fin du bloc (Node 24+)
{
  await using handle = await fs.open(fichier, 'r');
  const { size } = await handle.stat();
  console.log('Taille via FileHandle :', size, 'octets');
}
