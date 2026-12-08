// ENTITÉ Tache : contient les données ET les règles métier (modèle de domaine riche).
// Les transitions de statut sont des méthodes qui vérifient leurs règles :
//
//   A_FAIRE ──demarrer()──► EN_COURS ──terminer()──► TERMINEE
//      └────────────terminer()─────────────────────────┘    │
//      ▲─────────────────────rouvrir()──────────────────────┘

import { ErreurMetier, ErreurValidation } from '../../core/erreurs.js';

export const StatutTache = Object.freeze({
  A_FAIRE: 'A_FAIRE',
  EN_COURS: 'EN_COURS',
  TERMINEE: 'TERMINEE',
});

export const Priorite = Object.freeze({
  BASSE: 'BASSE',
  MOYENNE: 'MOYENNE',
  HAUTE: 'HAUTE',
});

export class Tache {
  #id;
  #utilisateurId;
  #titre;
  #description;
  #statut;
  #priorite;
  #echeance;
  #creeLe;
  #modifieLe;

  constructor({
    id = null,
    utilisateurId,
    titre,
    description = '',
    statut = StatutTache.A_FAIRE,
    priorite = Priorite.MOYENNE,
    echeance = null,
    creeLe = new Date(),
    modifieLe = creeLe,
  }) {
    if (!Number.isInteger(utilisateurId)) throw new ErreurValidation('utilisateurId invalide');
    if (!Object.values(StatutTache).includes(statut)) throw new ErreurValidation(`Statut inconnu : ${statut}`);
    this.#id = id;
    this.#utilisateurId = utilisateurId;
    this.titre = titre; // passe par les setters => validation
    this.description = description;
    this.priorite = priorite;
    this.echeance = echeance;
    this.#statut = statut;
    this.#creeLe = creeLe;
    this.#modifieLe = modifieLe;
  }

  // ---------- Accesseurs ----------
  get id() { return this.#id; }
  get utilisateurId() { return this.#utilisateurId; }
  get titre() { return this.#titre; }
  get description() { return this.#description; }
  get statut() { return this.#statut; }
  get priorite() { return this.#priorite; }
  get echeance() { return this.#echeance; }
  get creeLe() { return this.#creeLe; }
  get modifieLe() { return this.#modifieLe; }

  set titre(valeur) {
    if (typeof valeur !== 'string' || valeur.trim().length < 1 || valeur.length > 200) {
      throw new ErreurValidation('Le titre doit contenir entre 1 et 200 caractères');
    }
    this.#titre = valeur.trim();
  }

  set description(valeur) {
    this.#description = String(valeur ?? '').trim();
  }

  set priorite(valeur) {
    if (!Object.values(Priorite).includes(valeur)) throw new ErreurValidation(`Priorité inconnue : ${valeur}`);
    this.#priorite = valeur;
  }

  set echeance(valeur) {
    if (valeur !== null && !(valeur instanceof Date && !Number.isNaN(valeur.getTime()))) {
      throw new ErreurValidation('Échéance invalide');
    }
    this.#echeance = valeur;
  }

  // ---------- Règles métier ----------
  get estTerminee() {
    return this.#statut === StatutTache.TERMINEE;
  }

  get estEnRetard() {
    return this.#echeance !== null && !this.estTerminee && this.#echeance.getTime() < Date.now();
  }

  appartientA(utilisateurId) {
    return this.#utilisateurId === utilisateurId;
  }

  demarrer() {
    if (this.#statut !== StatutTache.A_FAIRE) {
      throw new ErreurMetier(`Impossible de démarrer une tâche au statut ${this.#statut}`);
    }
    this.#changerStatut(StatutTache.EN_COURS);
  }

  terminer() {
    if (this.estTerminee) throw new ErreurMetier('La tâche est déjà terminée');
    this.#changerStatut(StatutTache.TERMINEE);
  }

  rouvrir() {
    if (!this.estTerminee) throw new ErreurMetier('Seule une tâche terminée peut être rouverte');
    this.#changerStatut(StatutTache.A_FAIRE);
  }

  /** Modification partielle : seuls les champs fournis changent */
  modifier({ titre, description, priorite, echeance }) {
    if (this.estTerminee) throw new ErreurMetier('Une tâche terminée ne peut plus être modifiée (rouvre-la d\'abord)');
    if (titre !== undefined) this.titre = titre;
    if (description !== undefined) this.description = description;
    if (priorite !== undefined) this.priorite = priorite;
    if (echeance !== undefined) this.echeance = echeance;
    this.#toucher();
  }

  attribuerId(id) {
    if (this.#id !== null) throw new Error('Id déjà attribué');
    this.#id = id;
  }

  #changerStatut(statut) {
    this.#statut = statut;
    this.#toucher();
  }

  #toucher() {
    this.#modifieLe = new Date();
  }

  /** Représentation envoyée au client (le DTO de sortie) */
  toJSON() {
    return {
      id: this.#id,
      titre: this.#titre,
      description: this.#description,
      statut: this.#statut,
      priorite: this.#priorite,
      echeance: this.#echeance?.toISOString() ?? null,
      enRetard: this.estEnRetard,
      creeLe: this.#creeLe.toISOString(),
      modifieLe: this.#modifieLe.toISOString(),
    };
  }
}
