// Routes + contrôleur : traduisent HTTP <-> appels du service.
// Grâce à Express 5, les erreurs levées ici (même async) vont au gestionnaire global.

import { Router } from 'express';
import { valider } from '../middlewares/valider.js';
import { schemaProduit, schemaModification, schemaId, schemaFiltres } from './produits.schemas.js';

export function routesProduits(service) {
  const router = Router();

  router.get('/', valider({ query: schemaFiltres }), (req, res) => {
    res.json(service.lister(req.valide.query));
  });

  // ⚠ Déclarée AVANT '/:id', sinon "statistiques" serait pris pour un id
  router.get('/statistiques', (req, res) => {
    res.json(service.statistiques());
  });

  router.get('/:id', valider({ params: schemaId }), (req, res) => {
    res.json(service.obtenir(req.valide.params.id));
  });

  router.post('/', valider({ body: schemaProduit }), (req, res) => {
    const produit = service.creer(req.valide.body);
    res.status(201).location(`${req.baseUrl}/${produit.id}`).json(produit);
  });

  router.patch('/:id', valider({ params: schemaId, body: schemaModification }), (req, res) => {
    res.json(service.modifier(req.valide.params.id, req.valide.body));
  });

  router.delete('/:id', valider({ params: schemaId }), (req, res) => {
    service.supprimer(req.valide.params.id);
    res.sendStatus(204);
  });

  return router;
}
