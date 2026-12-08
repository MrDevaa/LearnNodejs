// CONTRÔLEUR des tâches : lit la requête, appelle le service, renvoie une réponse.

import { ok, cree, sansContenu } from '../../core/routeur.js';

export class TacheController {
  #service;

  constructor({ tacheService }) {
    this.#service = tacheService;
  }

  lister = (req) => ok(this.#service.lister(req.utilisateur.sub, req.query));
  statistiques = (req) => ok(this.#service.statistiques(req.utilisateur.sub));
  obtenir = (req) => ok(this.#service.obtenir(req.utilisateur.sub, Number(req.params.id)));
  creer = (req) => cree(this.#service.creer(req.utilisateur.sub, req.corps));
  modifier = (req) => ok(this.#service.modifier(req.utilisateur.sub, Number(req.params.id), req.corps));
  action = (req) => ok(this.#service.executerAction(req.utilisateur.sub, Number(req.params.id), req.params.action));
  supprimer = (req) => {
    this.#service.supprimer(req.utilisateur.sub, Number(req.params.id));
    return sansContenu();
  };

  enregistrerRoutes(routeur, authentifie) {
    const ID = ':id(\\d+)'; // l'id doit être numérique
    routeur
      .get('/api/taches', authentifie, this.lister)
      .post('/api/taches', authentifie, this.creer)
      .get('/api/taches/statistiques', authentifie, this.statistiques)
      .get(`/api/taches/${ID}`, authentifie, this.obtenir)
      .patch(`/api/taches/${ID}`, authentifie, this.modifier)
      .delete(`/api/taches/${ID}`, authentifie, this.supprimer)
      .post(`/api/taches/${ID}/:action(demarrer|terminer|rouvrir)`, authentifie, this.action);
  }
}
