// Service des tâches : chaque méthode reçoit l'id de l'utilisateur connecté.
// Un utilisateur ne voit et ne modifie QUE ses propres tâches.

import { and, asc, count, desc, eq, like, sql } from 'drizzle-orm';
import { taches } from '../../db/schema.js';
import { ErreurIntrouvable } from '../../erreurs.js';
import { estEnRetard, nouveauStatut, verifierModification } from './taches.regles.js';

// Ordre métier des priorités pour le tri (HAUTE avant BASSE en "desc")
const RANG_PRIORITE = sql`case ${taches.priorite} when 'BASSE' then 1 when 'MOYENNE' then 2 else 3 end`;
const COLONNES_TRI = { creeLe: taches.creeLe, echeance: taches.echeance, titre: taches.titre, priorite: RANG_PRIORITE };

const versVue = (t, maintenant) => ({ ...t, enRetard: estEnRetard(t, maintenant) });

export class TachesService {
  #db;
  #horloge;

  /** horloge injectable : les tests peuvent fixer "maintenant" */
  constructor(db, horloge = () => new Date()) {
    this.#db = db;
    this.#horloge = horloge;
  }

  async lister(utilisateurId, { statut, priorite, q, tri = 'creeLe', ordre = 'desc', page = 1, taille = 20 }) {
    const filtre = and(
      eq(taches.utilisateurId, utilisateurId),
      statut ? eq(taches.statut, statut) : undefined,
      priorite ? eq(taches.priorite, priorite) : undefined,
      q ? like(taches.titre, `%${q}%`) : undefined,
    );
    const sens = ordre === 'asc' ? asc : desc;

    const [elements, [{ total }]] = await Promise.all([
      this.#db.select().from(taches).where(filtre).orderBy(sens(COLONNES_TRI[tri]), desc(taches.id)).limit(taille).offset((page - 1) * taille),
      this.#db.select({ total: count() }).from(taches).where(filtre),
    ]);
    const maintenant = this.#horloge();
    return { elements: elements.map((t) => versVue(t, maintenant)), total, page, pages: Math.ceil(total / taille) };
  }

  async obtenir(utilisateurId, id) {
    const tache = await this.#db.query.taches.findFirst({
      where: and(eq(taches.id, id), eq(taches.utilisateurId, utilisateurId)),
    });
    // 404 aussi si la tâche existe mais appartient à quelqu'un d'autre : on ne révèle rien
    if (!tache) throw new ErreurIntrouvable(`Tâche ${id} introuvable`);
    return versVue(tache, this.#horloge());
  }

  async creer(utilisateurId, donnees) {
    const [t] = await this.#db.insert(taches).values({ ...donnees, titre: donnees.titre.trim(), utilisateurId }).returning();
    return versVue(t, this.#horloge());
  }

  async modifier(utilisateurId, id, changements) {
    const tache = await this.obtenir(utilisateurId, id);
    verifierModification(tache, changements);
    return this.#enregistrer(id, { ...changements, ...(changements.titre && { titre: changements.titre.trim() }) });
  }

  async changerStatut(utilisateurId, id, action) {
    const tache = await this.obtenir(utilisateurId, id);
    return this.#enregistrer(id, { statut: nouveauStatut(tache.statut, action) });
  }

  async supprimer(utilisateurId, id) {
    await this.obtenir(utilisateurId, id);
    await this.#db.delete(taches).where(eq(taches.id, id));
  }

  async statistiques(utilisateurId) {
    const lignes = await this.#db
      .select({ statut: taches.statut, nombre: count() })
      .from(taches)
      .where(eq(taches.utilisateurId, utilisateurId))
      .groupBy(taches.statut);
    const parStatut = { A_FAIRE: 0, EN_COURS: 0, TERMINEE: 0, ...Object.fromEntries(lignes.map((l) => [l.statut, l.nombre])) };
    const total = parStatut.A_FAIRE + parStatut.EN_COURS + parStatut.TERMINEE;

    const [{ enRetard }] = await this.#db
      .select({ enRetard: count() })
      .from(taches)
      .where(
        and(
          eq(taches.utilisateurId, utilisateurId),
          sql`${taches.statut} != 'TERMINEE'`,
          sql`${taches.echeance} is not null and ${taches.echeance} < ${this.#horloge().toISOString()}`,
        ),
      );

    return { total, parStatut, enRetard, tauxCompletion: total ? Math.round((parStatut.TERMINEE / total) * 100) : 0 };
  }

  async #enregistrer(id, valeurs) {
    const [t] = await this.#db
      .update(taches)
      .set({ ...valeurs, modifieLe: this.#horloge().toISOString() })
      .where(eq(taches.id, id))
      .returning();
    return versVue(t, this.#horloge());
  }
}
