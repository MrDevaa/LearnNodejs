// SERVICE des tâches : orchestre l'entité et le repository, applique la sécurité
// (un utilisateur ne voit que SES tâches). Aucun code HTTP ou SQL ici.

import { Tache, StatutTache, Priorite } from './tache.js';
import { valider } from '../../core/validation.js';
import { ErreurIntrouvable, ErreurValidation } from '../../core/erreurs.js';

// Les "DTO d'entrée" : ce que le client a le droit d'envoyer
const SCHEMA_TACHE = {
  titre: { type: 'string', requis: true, min: 1, max: 200 },
  description: { type: 'string', max: 2000 },
  priorite: { type: 'string', enum: Object.values(Priorite) },
  echeance: { type: 'date', nullable: true },
};

const SCHEMA_FILTRES = {
  statut: { type: 'string', enum: Object.values(StatutTache) },
  priorite: { type: 'string', enum: Object.values(Priorite) },
  q: { type: 'string', max: 100 },
  tri: { type: 'string', enum: ['creeLe', 'echeance', 'titre', 'priorite'] },
  ordre: { type: 'string', enum: ['asc', 'desc'] },
  page: { type: 'entier', min: 1 },
  taille: { type: 'entier', min: 1, max: 100 },
};

const ACTIONS = Object.freeze(['demarrer', 'terminer', 'rouvrir']);

export class TacheService {
  #tacheRepository;

  constructor({ tacheRepository }) {
    this.#tacheRepository = tacheRepository;
  }

  lister(utilisateurId, query = {}) {
    const { q, page = 1, taille = 20, ...filtres } = valider(query, SCHEMA_FILTRES);
    const { elements, total } = this.#tacheRepository.rechercher(utilisateurId, { ...filtres, recherche: q, page, taille });
    return { elements, total, page, taille, pages: Math.ceil(total / taille) };
  }

  obtenir(utilisateurId, id) {
    const tache = this.#tacheRepository.trouverParId(id);
    // Si la tâche appartient à un autre utilisateur, on répond "introuvable"
    // (et non "interdit") pour ne pas révéler son existence.
    if (!tache || !tache.appartientA(utilisateurId)) throw new ErreurIntrouvable(`Tâche ${id} introuvable`);
    return tache;
  }

  creer(utilisateurId, donnees) {
    const champs = valider(donnees, SCHEMA_TACHE);
    return this.#tacheRepository.sauvegarder(new Tache({ ...champs, utilisateurId }));
  }

  modifier(utilisateurId, id, donnees) {
    const tache = this.obtenir(utilisateurId, id);
    tache.modifier(valider(donnees, SCHEMA_TACHE, { partiel: true }));
    return this.#tacheRepository.sauvegarder(tache);
  }

  executerAction(utilisateurId, id, action) {
    if (!ACTIONS.includes(action)) throw new ErreurValidation(`Action inconnue : ${action}`);
    const tache = this.obtenir(utilisateurId, id);
    tache[action](); // appel dynamique de demarrer() / terminer() / rouvrir()
    return this.#tacheRepository.sauvegarder(tache);
  }

  supprimer(utilisateurId, id) {
    this.obtenir(utilisateurId, id); // vérifie l'existence et la propriété
    this.#tacheRepository.supprimerParId(id);
  }

  statistiques(utilisateurId) {
    return this.#tacheRepository.statistiques(utilisateurId);
  }
}
