// Construit l'application Express (sans la démarrer) : réutilisable dans les tests.

import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { HttpError } from './erreurs.js';
import { ProduitsRepository } from './produits/produits.repository.js';
import { ProduitsService } from './produits/produits.service.js';
import { routesProduits } from './produits/produits.routes.js';

const PRODUITS_DEMO = [
  { nom: 'Clavier mécanique', prix: 89.9, categorie: 'informatique', stock: 12, description: 'Switchs rouges' },
  { nom: 'Souris sans fil', prix: 29.9, categorie: 'informatique', stock: 0, description: '' },
  { nom: 'Lampe de bureau', prix: 34.5, categorie: 'maison', stock: 8, description: 'LED' },
  { nom: 'Node.js de A à Z', prix: 39, categorie: 'livres', stock: 25, description: '' },
  { nom: 'Tapis de yoga', prix: 24.99, categorie: 'sport', stock: 5, description: '' },
];

export function creerApp({ produits = PRODUITS_DEMO, journaliser = true } = {}) {
  const app = express();

  // --- Middlewares globaux ---
  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: '100kb' }));
  if (journaliser) {
    app.use((req, res, next) => {
      const debut = performance.now();
      res.on('finish', () =>
        console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${(performance.now() - debut).toFixed(1)} ms)`),
      );
      next();
    });
  }

  // --- Assemblage des couches (injection de dépendances) ---
  const service = new ProduitsService(new ProduitsRepository(produits));

  // --- Routes ---
  app.get('/api/sante', (req, res) => res.json({ statut: 'ok' }));
  app.use('/api/produits', routesProduits(service));

  // --- 404 ---
  app.use((req, res) => res.status(404).json({ erreur: `Route ${req.method} ${req.originalUrl} introuvable` }));

  // --- Gestionnaire d'erreurs global ---
  app.use((err, req, res, _next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ erreur: 'JSON invalide' });
    if (err instanceof HttpError) {
      return res.status(err.statut).json({ erreur: err.message, ...(err.details && { details: err.details }) });
    }
    console.error(err);
    res.status(500).json({ erreur: 'Erreur interne du serveur' });
  });

  return app;
}
