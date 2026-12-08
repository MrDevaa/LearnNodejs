// Lancer : node 21-express/04-erreurs.js
// Tester :
//   curl http://localhost:3000/utilisateurs/1
//   curl http://localhost:3000/utilisateurs/99      -> 404 (erreur métier)
//   curl http://localhost:3000/plantage            -> 500 (bug)
//   curl http://localhost:3000/nimporte-quoi        -> 404 (route inconnue)
//   curl -X POST http://localhost:3000/json -H "Content-Type: application/json" -d "{mauvais"  -> 400

import express from 'express';

const app = express();
app.use(express.json());

// Une classe d'erreur HTTP réutilisable
class HttpError extends Error {
  constructor(statut, message) {
    super(message);
    this.statut = statut;
  }
}

const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
const utilisateurs = new Map([[1, { id: 1, nom: 'Ana' }]]);

// ✅ Express 5 : une erreur levée dans une fonction async va AUTOMATIQUEMENT
// au gestionnaire d'erreurs. (En Express 4 il fallait try/catch + next(err).)
app.get('/utilisateurs/:id', async (req, res) => {
  await attendre(10); // simule une requête en base
  const u = utilisateurs.get(Number(req.params.id));
  if (!u) throw new HttpError(404, `Utilisateur ${req.params.id} introuvable`);
  res.json(u);
});

app.get('/plantage', async () => {
  const objet = undefined;
  return objet.propriete; // TypeError : un vrai bug
});

app.post('/json', (req, res) => res.json({ recu: req.body }));

// --- 404 : aucune route n'a répondu (à placer APRÈS toutes les routes) ---
app.use((req, res) => {
  res.status(404).json({ erreur: `Route ${req.method} ${req.originalUrl} introuvable` });
});

// --- Gestionnaire d'erreurs global : reconnaissable à ses 4 paramètres ---
// (à placer en TOUT dernier)
app.use((err, req, res, _next) => {
  // Erreur de parsing JSON levée par express.json()
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erreur: 'JSON invalide' });
  }
  const statut = err.statut ?? 500;
  if (statut === 500) console.error('💥', err); // on journalise les vrais bugs
  res.status(statut).json({
    erreur: statut === 500 ? 'Erreur interne du serveur' : err.message, // ne jamais exposer la stack
  });
});

app.listen(3000, () => console.log('🚀 http://localhost:3000/utilisateurs/1'));
