// Lancer : node 21-express/03-middlewares.js
// Tester :
//   curl http://localhost:3000/public
//   curl http://localhost:3000/admin                          -> 401
//   curl http://localhost:3000/admin -H "Authorization: secret" -> 200
//   (répète vite une requête 6 fois pour déclencher la limite)

import express from 'express';

const app = express();

// --- 1) Middleware de log : s'exécute pour TOUTES les requêtes ---
app.use((req, res, next) => {
  const debut = performance.now();
  // 'finish' est émis quand la réponse est envoyée
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${(performance.now() - debut).toFixed(1)} ms)`);
  });
  next(); // ⚠ sans next() (ni réponse), la requête reste bloquée
});

// --- 2) Middleware qui ajoute une info à la requête ---
app.use((req, res, next) => {
  req.idRequete = crypto.randomUUID().slice(0, 8);
  res.setHeader('X-Request-Id', req.idRequete);
  next();
});

// --- 3) Middleware "fabrique" configurable : limite de requêtes par IP ---
function limiteDeRequetes({ max, fenetreMs }) {
  const compteurs = new Map();
  return (req, res, next) => {
    const maintenant = Date.now();
    const entree = compteurs.get(req.ip) ?? { nombre: 0, debut: maintenant };
    if (maintenant - entree.debut > fenetreMs) Object.assign(entree, { nombre: 0, debut: maintenant });
    entree.nombre++;
    compteurs.set(req.ip, entree);
    if (entree.nombre > max) return res.status(429).json({ erreur: 'Trop de requêtes, réessaie plus tard' });
    next();
  };
}
app.use(limiteDeRequetes({ max: 5, fenetreMs: 10_000 }));

// --- 4) Middleware appliqué à UNE route seulement ---
function exigerAuth(req, res, next) {
  if (req.get('Authorization') !== 'secret') {
    return res.status(401).json({ erreur: 'Non autorisé' }); // on répond : la chaîne s'arrête
  }
  req.utilisateur = { nom: 'admin' };
  next();
}

app.get('/public', (req, res) => res.json({ message: 'Accessible à tous', id: req.idRequete }));
app.get('/admin', exigerAuth, (req, res) => res.json({ message: `Bienvenue ${req.utilisateur.nom}` }));

// --- 5) Plusieurs middlewares enchaînés sur une route ---
const etape = (n) => (req, res, next) => {
  (req.etapes ??= []).push(n);
  next();
};
app.get('/chaine', etape(1), etape(2), etape(3), (req, res) => res.json({ etapes: req.etapes }));

app.listen(3000, () => console.log('🚀 http://localhost:3000/public'));
