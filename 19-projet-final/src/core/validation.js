// Un mini-validateur déclaratif (comme les bibliothèques Zod ou Joi, en très simple).
//
// Exemple de schéma :
//   { titre: { type: 'string', requis: true, min: 1, max: 200 },
//     priorite: { type: 'string', enum: ['BASSE', 'HAUTE'] },
//     echeance: { type: 'date', nullable: true } }

import { ErreurValidation } from './erreurs.js';

/**
 * Valide et nettoie des données selon un schéma.
 * @param {object} donnees  données brutes (corps de requête)
 * @param {object} schema   règles par champ
 * @param {{ partiel?: boolean }} options  partiel = true pour une mise à jour (rien n'est requis)
 * @returns {object} uniquement les champs connus, nettoyés et convertis
 */
export function valider(donnees, schema, { partiel = false } = {}) {
  if (typeof donnees !== 'object' || donnees === null || Array.isArray(donnees)) {
    throw new ErreurValidation('Le corps doit être un objet JSON');
  }

  const resultat = {};
  const erreurs = {};

  for (const [champ, regle] of Object.entries(schema)) {
    const brut = donnees[champ];

    if (brut === undefined || brut === '') {
      if (regle.requis && !partiel) erreurs[champ] = 'obligatoire';
      continue;
    }
    if (brut === null) {
      if (regle.nullable) resultat[champ] = null;
      else erreurs[champ] = 'ne peut pas être null';
      continue;
    }

    const { valeur, erreur } = convertir(brut, regle);
    if (erreur) {
      erreurs[champ] = erreur;
      continue;
    }
    if (regle.enum && !regle.enum.includes(valeur)) {
      erreurs[champ] = `valeurs possibles : ${regle.enum.join(', ')}`;
      continue;
    }
    resultat[champ] = valeur;
  }

  if (Object.keys(erreurs).length > 0) throw new ErreurValidation('Données invalides', erreurs);
  if (partiel && Object.keys(resultat).length === 0) {
    throw new ErreurValidation(`Aucun champ à modifier (champs acceptés : ${Object.keys(schema).join(', ')})`);
  }
  return resultat;
}

function convertir(brut, regle) {
  switch (regle.type) {
    case 'string': {
      if (typeof brut !== 'string') return { erreur: 'doit être une chaîne' };
      const valeur = brut.trim();
      if (regle.min !== undefined && valeur.length < regle.min) return { erreur: `au moins ${regle.min} caractère(s)` };
      if (regle.max !== undefined && valeur.length > regle.max) return { erreur: `au plus ${regle.max} caractères` };
      if (regle.motif && !regle.motif.test(valeur)) return { erreur: regle.messageMotif ?? 'format invalide' };
      return { valeur };
    }
    case 'date': {
      const date = new Date(brut);
      if (typeof brut !== 'string' || Number.isNaN(date.getTime())) return { erreur: 'date ISO 8601 attendue (ex : 2026-12-31)' };
      return { valeur: date };
    }
    case 'entier': {
      const n = typeof brut === 'string' ? Number(brut) : brut;
      if (!Number.isInteger(n)) return { erreur: 'doit être un entier' };
      if (regle.min !== undefined && n < regle.min) return { erreur: `minimum ${regle.min}` };
      if (regle.max !== undefined && n > regle.max) return { erreur: `maximum ${regle.max}` };
      return { valeur: n };
    }
    default:
      return { valeur: brut };
  }
}
