// REPOSITORY des tâches : SQL uniquement, aucune règle métier.

import { BaseRepository } from '../../database/base-repository.js';
import { Tache } from './tache.js';

// Liste blanche des colonnes de tri : on ne met JAMAIS une saisie utilisateur directement dans le SQL
const TRIS = Object.freeze({
  creeLe: 'cree_le',
  echeance: 'echeance',
  titre: 'titre',
  priorite: "CASE priorite WHEN 'HAUTE' THEN 3 WHEN 'MOYENNE' THEN 2 ELSE 1 END",
});

export class TacheRepository extends BaseRepository {
  constructor(db) {
    super(db, 'taches');
  }

  versEntite(l) {
    return new Tache({
      id: l.id,
      utilisateurId: l.utilisateur_id,
      titre: l.titre,
      description: l.description,
      statut: l.statut,
      priorite: l.priorite,
      echeance: l.echeance ? new Date(l.echeance) : null,
      creeLe: new Date(l.cree_le),
      modifieLe: new Date(l.modifie_le),
    });
  }

  /** INSERT si nouvelle, UPDATE sinon */
  sauvegarder(tache) {
    const valeurs = {
      titre: tache.titre,
      description: tache.description,
      statut: tache.statut,
      priorite: tache.priorite,
      echeance: tache.echeance?.toISOString() ?? null,
      modifie_le: tache.modifieLe.toISOString(),
    };

    if (tache.id === null) {
      const { lastInsertRowid } = this.db.prepare(`
        INSERT INTO taches (utilisateur_id, titre, description, statut, priorite, echeance, cree_le, modifie_le)
        VALUES (:utilisateur_id, :titre, :description, :statut, :priorite, :echeance, :cree_le, :modifie_le)
      `).run({ ...valeurs, utilisateur_id: tache.utilisateurId, cree_le: tache.creeLe.toISOString() });
      tache.attribuerId(Number(lastInsertRowid));
    } else {
      this.db.prepare(`
        UPDATE taches SET titre = :titre, description = :description, statut = :statut,
               priorite = :priorite, echeance = :echeance, modifie_le = :modifie_le
        WHERE id = :id
      `).run({ ...valeurs, id: tache.id });
    }
    return tache;
  }

  /** Recherche paginée avec filtres */
  rechercher(utilisateurId, { statut, priorite, recherche, tri = 'creeLe', ordre = 'desc', page = 1, taille = 20 } = {}) {
    const conditions = ['utilisateur_id = :uid'];
    const params = { uid: utilisateurId };
    if (statut) {
      conditions.push('statut = :statut');
      params.statut = statut;
    }
    if (priorite) {
      conditions.push('priorite = :priorite');
      params.priorite = priorite;
    }
    if (recherche) {
      conditions.push('(titre LIKE :q OR description LIKE :q)');
      params.q = `%${recherche}%`;
    }
    const where = conditions.join(' AND ');
    const colonne = TRIS[tri] ?? TRIS.creeLe;
    const sens = ordre === 'asc' ? 'ASC' : 'DESC';

    const total = this.db.prepare(`SELECT COUNT(*) AS n FROM taches WHERE ${where}`).get(params).n;
    const elements = this.db
      .prepare(`SELECT * FROM taches WHERE ${where} ORDER BY ${colonne} ${sens}, id ${sens} LIMIT :limite OFFSET :decalage`)
      .all({ ...params, limite: taille, decalage: (page - 1) * taille })
      .map((l) => this.versEntite(l));

    return { elements, total };
  }

  statistiques(utilisateurId) {
    const s = this.db.prepare(`
      SELECT COUNT(*) AS total,
             SUM(statut = 'A_FAIRE')  AS aFaire,
             SUM(statut = 'EN_COURS') AS enCours,
             SUM(statut = 'TERMINEE') AS terminees,
             SUM(echeance IS NOT NULL AND echeance < :maintenant AND statut != 'TERMINEE') AS enRetard
      FROM taches WHERE utilisateur_id = :uid
    `).get({ uid: utilisateurId, maintenant: new Date().toISOString() });
    return {
      total: s.total,
      aFaire: s.aFaire ?? 0,
      enCours: s.enCours ?? 0,
      terminees: s.terminees ?? 0,
      enRetard: s.enRetard ?? 0,
      tauxCompletion: s.total ? Math.round(((s.terminees ?? 0) / s.total) * 100) : 0,
    };
  }
}
