// Lancer : node 08-buffer-streams/04-pipeline-gzip.js

import fs from 'node:fs';
import { mkdir, stat, writeFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pipeline } from 'node:stream/promises';
import zlib from 'node:zlib';

const dossier = join(import.meta.dirname, 'tmp');
await mkdir(dossier, { recursive: true });

const source = join(dossier, 'gros.txt');
const compresse = source + '.gz';
const decompresse = join(dossier, 'gros-restaure.txt');

// Créer un fichier texte répétitif (~5 Mo) : il se compresse très bien
await writeFile(source, 'Node.js est génial avec les streams !\n'.repeat(130_000));

// --- Compresser : lecture -> gzip -> écriture ---
console.time('compression');
await pipeline(fs.createReadStream(source), zlib.createGzip(), fs.createWriteStream(compresse));
console.timeEnd('compression');

// --- Décompresser ---
await pipeline(fs.createReadStream(compresse), zlib.createGunzip(), fs.createWriteStream(decompresse));

const [t1, t2, t3] = await Promise.all([source, compresse, decompresse].map((f) => stat(f)));
console.log(`Original    : ${(t1.size / 1024).toFixed(0)} Ko`);
console.log(`Compressé   : ${(t2.size / 1024).toFixed(0)} Ko (${((t2.size / t1.size) * 100).toFixed(2)} %)`);
console.log(`Décompressé : ${(t3.size / 1024).toFixed(0)} Ko`);
console.log('Identique ?', (await readFile(source)).equals(await readFile(decompresse)));

// --- Gestion d'erreur : pipeline rejette et ferme tous les streams ---
try {
  await pipeline(fs.createReadStream(join(dossier, 'absent.txt')), zlib.createGzip(), fs.createWriteStream(join(dossier, 'x.gz')));
} catch (err) {
  console.log('Erreur gérée par pipeline :', err.code);
}

// --- Autres algorithmes disponibles nativement ---
const texte = Buffer.from('a'.repeat(10_000));
console.log('gzip   :', zlib.gzipSync(texte).length, 'octets');
console.log('brotli :', zlib.brotliCompressSync(texte).length, 'octets');
if (zlib.zstdCompressSync) console.log('zstd   :', zlib.zstdCompressSync(texte).length, 'octets');
