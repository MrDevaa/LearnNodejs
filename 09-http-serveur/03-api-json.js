// Lancer : node 09-http-serveur/03-api-json.js
// Tester :
//   curl http://localhost:3000/api/utilisateurs
//   curl -X POST http://localhost:3000/api/utilisateurs -H "Content-Type: application/json" -d "{\"nom\":\"Ana\",\"email\":\"ana@ex.com\"}"
//   curl -X POST http://localhost:3000/api/utilisateurs -d "pas du json"

import http from 'node:http';

const utilisateurs = [{ id: 1, nom: 'Admin', email: 'admin@ex.com' }];

// Lire le corps de la requête (c'est un stream !) avec une limite de taille
async function lireJson(req, limite = 1_000_000) {
  const morceaux = [];
  let taille = 0;
  for await (const chunk of req) {
    taille += chunk.length;
    if (taille > limite) throw new ErreurHttp(413, 'Corps trop volumineux');
    morceaux.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(morceaux).toString('utf8') || '{}');
  } catch {
    throw new ErreurHttp(400, 'JSON invalide');
  }
}

function json(res, statut, donnees) {
  res.writeHead(statut, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(donnees));
}

class ErreurHttp extends Error {
  constructor(statut, message) {
    super(message);
    this.statut = statut;
  }
}

const serveur = http.createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://localhost');

    if (pathname === '/api/utilisateurs' && req.method === 'GET') {
      return json(res, 200, utilisateurs);
    }

    if (pathname === '/api/utilisateurs' && req.method === 'POST') {
      const { nom, email } = await lireJson(req);
      if (!nom || !email?.includes('@')) {
        throw new ErreurHttp(400, 'Champs "nom" et "email" valides requis');
      }
      const nouveau = { id: utilisateurs.length + 1, nom, email };
      utilisateurs.push(nouveau);
      res.setHeader('Location', `/api/utilisateurs/${nouveau.id}`);
      return json(res, 201, nouveau);
    }

    throw new ErreurHttp(404, `Route ${req.method} ${pathname} introuvable`);
  } catch (err) {
    // Gestion centralisée des erreurs
    const statut = err instanceof ErreurHttp ? err.statut : 500;
    if (statut === 500) console.error(err);
    json(res, statut, { erreur: statut === 500 ? 'Erreur interne' : err.message });
  }
});

serveur.listen(3000, () => console.log('🚀 API sur http://localhost:3000/api/utilisateurs'));
