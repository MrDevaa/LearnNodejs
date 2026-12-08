// Lancer : node 09-http-serveur/04-fichiers-statiques.js
// Puis ouvre http://localhost:3000

import http from 'node:http';
import fs from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';

const DOSSIER_PUBLIC = path.join(import.meta.dirname, 'public');

const TYPES_MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
};

const serveur = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  const demande = pathname === '/' ? '/index.html' : decodeURIComponent(pathname);

  // 🔒 SÉCURITÉ : empêcher le "path traversal" (ex : /../../package.json)
  const chemin = path.join(DOSSIER_PUBLIC, path.normalize(demande));
  if (!chemin.startsWith(DOSSIER_PUBLIC + path.sep)) {
    res.writeHead(403).end('Interdit');
    return;
  }

  try {
    const infos = await stat(chemin);
    if (!infos.isFile()) throw Object.assign(new Error(), { code: 'ENOENT' });

    res.writeHead(200, {
      'Content-Type': TYPES_MIME[path.extname(chemin)] ?? 'application/octet-stream',
      'Content-Length': infos.size,
      'Cache-Control': 'public, max-age=60',
    });
    // Envoi en stream : fonctionne même pour une vidéo de plusieurs Go
    await pipeline(fs.createReadStream(chemin), res);
  } catch (err) {
    if (err.code === 'ENOENT') {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('404 - Fichier introuvable');
    } else if (!res.headersSent) {
      res.writeHead(500).end('Erreur serveur');
    }
  }
  console.log(`${req.method} ${pathname} -> ${res.statusCode}`);
});

serveur.listen(3000, () => console.log('🚀 Fichiers statiques sur http://localhost:3000'));
