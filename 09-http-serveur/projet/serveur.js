// PROJET 09 : API REST de notes (CRUD) + interface web
// Lancer : node --watch 09-http-serveur/projet/serveur.js
// Puis : http://localhost:3000 (interface) ou requetes.http (API)
//
// Routes :
//   GET    /api/notes          liste des notes
//   GET    /api/notes/:id      une note
//   POST   /api/notes          créer   { "titre": "...", "contenu": "..." }
//   PUT    /api/notes/:id      modifier
//   DELETE /api/notes/:id      supprimer
//
// Notions : http, routeur maison, middlewares, JSON, codes HTTP, validation, CORS

import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Routeur, ErreurHttp, envoyerJson, lireJson } from './routeur.js';
import { NotesStore } from './notes-store.js';

const store = new NotesStore();
await store.charger();

function valider({ titre, contenu }) {
  if (typeof titre !== 'string' || titre.trim().length < 1 || titre.length > 100) {
    throw new ErreurHttp(400, 'Le titre est obligatoire (1 à 100 caractères)');
  }
  if (contenu !== undefined && typeof contenu !== 'string') {
    throw new ErreurHttp(400, 'Le contenu doit être une chaîne');
  }
  // On n'inclut "contenu" que s'il est fourni (sinon un PUT effacerait l'ancien)
  return contenu === undefined ? { titre: titre.trim() } : { titre: titre.trim(), contenu };
}

function trouverOu404(id) {
  const note = store.trouver(id);
  if (!note) throw new ErreurHttp(404, `Note ${id} introuvable`);
  return note;
}

const routeur = new Routeur()
  // Middleware de log
  .utiliser((req, res) => {
    const debut = performance.now();
    res.on('finish', () =>
      console.log(`${req.method} ${req.url} -> ${res.statusCode} (${(performance.now() - debut).toFixed(1)} ms)`),
    );
  })
  // Middleware CORS (autoriser un front sur un autre domaine)
  .utiliser((_req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  })

  .get('/', async (_req, res) => {
    const html = await readFile(join(import.meta.dirname, 'public', 'index.html'));
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(html);
  })
  .get('/api/notes', (req, res) => {
    const q = req.query.q?.toLowerCase();
    const notes = store.lister().filter((n) => !q || n.titre.toLowerCase().includes(q));
    envoyerJson(res, 200, notes);
  })
  .get('/api/notes/:id', (req, res) => envoyerJson(res, 200, trouverOu404(req.params.id)))
  .post('/api/notes', async (req, res) => {
    const note = await store.creer(valider(await lireJson(req)));
    envoyerJson(res, 201, note);
  })
  .put('/api/notes/:id', async (req, res) => {
    trouverOu404(req.params.id);
    const note = await store.modifier(req.params.id, valider(await lireJson(req)));
    envoyerJson(res, 200, note);
  })
  .delete('/api/notes/:id', async (req, res) => {
    trouverOu404(req.params.id);
    await store.supprimer(req.params.id);
    envoyerJson(res, 204);
  });

const PORT = Number(process.env.PORT ?? 3000);
const serveur = http.createServer(routeur.gestionnaire());
serveur.listen(PORT, () => console.log(`🚀 API Notes sur http://localhost:${PORT}`));

process.on('SIGINT', () => serveur.close(() => process.exit(0)));
