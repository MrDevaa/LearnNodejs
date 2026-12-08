// Couche d'accès aux données du blog : toutes les requêtes Drizzle sont ICI.
// Le reste de l'application (CLI, API...) ne voit jamais de SQL.

import { and, count, desc, eq, like, sql } from 'drizzle-orm';
import { articles, articlesTags, commentaires, tags, utilisateurs } from '../src/schema.js';

export class ErreurBlog extends Error {}

export class BlogRepository {
  #db;

  constructor(db) {
    this.#db = db;
  }

  // ---------- Utilisateurs ----------
  async creerUtilisateur({ nom, email, role = 'lecteur' }) {
    const existe = await this.#db.query.utilisateurs.findFirst({ where: eq(utilisateurs.email, email) });
    if (existe) throw new ErreurBlog(`L'email ${email} est déjà utilisé`);
    const [u] = await this.#db.insert(utilisateurs).values({ nom, email, role }).returning();
    return u;
  }

  async utilisateurParEmail(email) {
    const u = await this.#db.query.utilisateurs.findFirst({ where: eq(utilisateurs.email, email) });
    if (!u) throw new ErreurBlog(`Utilisateur ${email} introuvable`);
    return u;
  }

  // ---------- Articles ----------
  async ecrireArticle({ email, titre, contenu, nomsTags = [] }) {
    const auteur = await this.utilisateurParEmail(email);
    if (auteur.role === 'lecteur') throw new ErreurBlog(`${auteur.nom} n'a pas le droit d'écrire (rôle lecteur)`);

    return this.#db.transaction(async (tx) => {
      const [article] = await tx.insert(articles).values({ titre, contenu, auteurId: auteur.id }).returning();
      for (const nom of new Set(nomsTags.map((t) => t.trim().toLowerCase()).filter(Boolean))) {
        // "upsert" : crée le tag s'il n'existe pas, sinon ne fait rien
        await tx.insert(tags).values({ nom }).onConflictDoNothing();
        const [tag] = await tx.select().from(tags).where(eq(tags.nom, nom));
        await tx.insert(articlesTags).values({ articleId: article.id, tagId: tag.id });
      }
      return article;
    });
  }

  async publier(articleId) {
    const [article] = await this.#db.update(articles).set({ publie: true }).where(eq(articles.id, articleId)).returning();
    if (!article) throw new ErreurBlog(`Article ${articleId} introuvable`);
    return article;
  }

  /** Lire un article publié (incrémente le compteur de vues) */
  async lire(articleId) {
    const [maj] = await this.#db
      .update(articles)
      .set({ vues: sql`${articles.vues} + 1` }) // calcul fait par la base : pas de conflit entre lectures simultanées
      .where(and(eq(articles.id, articleId), eq(articles.publie, true)))
      .returning({ id: articles.id });
    if (!maj) throw new ErreurBlog(`Article ${articleId} introuvable ou non publié`);

    const article = await this.#db.query.articles.findFirst({
      where: eq(articles.id, articleId),
      with: {
        auteur: { columns: { nom: true } },
        commentaires: { with: { auteur: { columns: { nom: true } } }, orderBy: (c, { asc }) => asc(c.id) },
        articlesTags: { with: { tag: true } },
      },
    });
    const { articlesTags: liens, ...reste } = article;
    return { ...reste, tags: liens.map((l) => l.tag.nom) };
  }

  async lister({ tag, recherche, inclureBrouillons = false } = {}) {
    const lignes = await this.#db
      .select({
        id: articles.id,
        titre: articles.titre,
        auteur: utilisateurs.nom,
        publie: articles.publie,
        vues: articles.vues,
        commentaires: sql`(select count(*) from ${commentaires} where ${commentaires.articleId} = ${articles.id})`.mapWith(Number),
      })
      .from(articles)
      .innerJoin(utilisateurs, eq(articles.auteurId, utilisateurs.id))
      .where(
        and(
          inclureBrouillons ? undefined : eq(articles.publie, true),
          recherche ? like(articles.titre, `%${recherche}%`) : undefined,
          tag
            ? sql`${articles.id} in (select ${articlesTags.articleId} from ${articlesTags}
                  join ${tags} on ${tags.id} = ${articlesTags.tagId} where ${tags.nom} = ${tag.toLowerCase()})`
            : undefined,
        ),
      )
      .orderBy(desc(articles.vues), articles.id);
    return lignes;
  }

  // ---------- Commentaires ----------
  async commenter({ email, articleId, texte }) {
    const auteur = await this.utilisateurParEmail(email);
    const article = await this.#db.query.articles.findFirst({ where: eq(articles.id, articleId) });
    if (!article?.publie) throw new ErreurBlog('On ne peut commenter qu’un article publié');
    const [c] = await this.#db.insert(commentaires).values({ texte, articleId, auteurId: auteur.id }).returning();
    return c;
  }

  // ---------- Statistiques ----------
  async statistiques() {
    const [totaux] = await this.#db
      .select({
        articles: count(),
        publies: sql`sum(${articles.publie})`.mapWith(Number),
        vues: sql`coalesce(sum(${articles.vues}), 0)`.mapWith(Number),
      })
      .from(articles);

    const tagsPopulaires = await this.#db
      .select({ tag: tags.nom, articles: count(articlesTags.articleId) })
      .from(tags)
      .leftJoin(articlesTags, eq(articlesTags.tagId, tags.id))
      .groupBy(tags.id)
      .orderBy(desc(count(articlesTags.articleId)), tags.nom)
      .limit(5);

    return { ...totaux, publies: totaux.publies ?? 0, tagsPopulaires };
  }
}
