// REPOSITORY : la seule couche qui parle à la base de données.

import { BaseRepository } from '../../database/base-repository.js';
import { Utilisateur } from './utilisateur.js';

export class UtilisateurRepository extends BaseRepository {
  constructor(db) {
    super(db, 'utilisateurs');
  }

  versEntite(ligne) {
    return new Utilisateur({
      id: ligne.id,
      email: ligne.email,
      nom: ligne.nom,
      motDePasseHash: ligne.mot_de_passe,
      creeLe: new Date(ligne.cree_le),
    });
  }

  trouverParEmail(email) {
    const ligne = this.db.prepare('SELECT * FROM utilisateurs WHERE email = ?').get(email.toLowerCase());
    return ligne ? this.versEntite(ligne) : null;
  }

  sauvegarder(utilisateur) {
    const { lastInsertRowid } = this.db
      .prepare('INSERT INTO utilisateurs (email, nom, mot_de_passe, cree_le) VALUES (?, ?, ?, ?)')
      .run(utilisateur.email, utilisateur.nom, utilisateur.motDePasseHash, utilisateur.creeLe.toISOString());
    utilisateur.attribuerId(Number(lastInsertRowid));
    return utilisateur;
  }
}
