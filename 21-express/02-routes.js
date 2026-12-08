// Lancer : node 21-express/02-routes.js
// Tester :
//   curl http://localhost:3000/api/livres
//   curl "http://localhost:3000/api/livres?auteur=hugo&tri=titre"
//   curl http://localhost:3000/api/livres/2
//   curl -X POST http://localhost:3000/api/livres -H "Content-Type: application/json" -d "{\"titre\":\"Germinal\",\"auteur\":\"Zola\"}"
//   curl -X DELETE http://localhost:3000/api/livres/1
//   curl http://localhost:3000/fichiers/docs/guide/intro.md

import express from 'express';

const app = express();
app.use(express.json()); // lit le corps JSON et le place dans req.body

let livres = [
  { id: 1, titre: 'Les Misérables', auteur: 'Hugo' },
  { id: 2, titre: 'Notre-Dame de Paris', auteur: 'Hugo' },
  { id: 3, titre: 'Le Petit Prince', auteur: 'Saint-Exupéry' },
];

// --- Un Router regroupe les routes d'une même ressource ---
const routeurLivres = express.Router();

// GET /api/livres?auteur=...&tri=...
routeurLivres.get('/', (req, res) => {
  const { auteur, tri } = req.query; // query string
  let resultat = livres;
  if (auteur) resultat = resultat.filter((l) => l.auteur.toLowerCase() === auteur.toLowerCase());
  if (tri === 'titre') resultat = resultat.toSorted((a, b) => a.titre.localeCompare(b.titre));
  res.json(resultat);
});

// GET /api/livres/:id  (paramètre d'URL)
routeurLivres.get('/:id', (req, res) => {
  const livre = livres.find((l) => l.id === Number(req.params.id));
  if (!livre) return res.status(404).json({ erreur: 'Livre introuvable' });
  res.json(livre);
});

routeurLivres.post('/', (req, res) => {
  const livre = { id: Math.max(0, ...livres.map((l) => l.id)) + 1, ...req.body };
  livres.push(livre);
  res.status(201).location(`/api/livres/${livre.id}`).json(livre);
});

routeurLivres.delete('/:id', (req, res) => {
  livres = livres.filter((l) => l.id !== Number(req.params.id));
  res.sendStatus(204);
});

// On "monte" le routeur sous un préfixe
app.use('/api/livres', routeurLivres);

// --- app.route() : plusieurs méthodes sur le même chemin ---
app
  .route('/api/parametres')
  .get((req, res) => res.json({ theme: 'sombre' }))
  .put((req, res) => res.json({ ...req.body, modifie: true }));

// --- Joker (Express 5) : /*chemin capture le reste de l'URL dans un tableau ---
app.get('/fichiers/*chemin', (req, res) => {
  res.json({ segments: req.params.chemin, cheminComplet: req.params.chemin.join('/') });
});

// --- Partie optionnelle (Express 5) : /rapport et /rapport.pdf ---
app.get('/rapport{.:format}', (req, res) => {
  res.json({ format: req.params.format ?? 'html' });
});

app.listen(3000, () => console.log('🚀 http://localhost:3000/api/livres'));
