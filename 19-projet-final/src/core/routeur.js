// Le routeur HTTP : le cœur de l'application (ce que fait Express en interne).
//  - associe méthode + URL à une chaîne de fonctions (middlewares puis contrôleur)
//  - lit le corps JSON
//  - envoie la réponse renvoyée par le contrôleur
//  - traduit les exceptions métier en codes HTTP (gestionnaire d'erreurs global)

import {
  ErreurApplication,
  ErreurValidation,
  ErreurAuthentification,
  ErreurIntrouvable,
  ErreurConflit,
  ErreurMetier,
} from './erreurs.js';

/** Erreurs propres au routage (404 route inconnue, 405, 413) */
class ErreurHttp extends Error {
  constructor(statut, message) {
    super(message);
    this.statut = statut;
  }
}

const STATUTS = new Map([
  [ErreurValidation, 400],
  [ErreurAuthentification, 401],
  [ErreurIntrouvable, 404],
  [ErreurConflit, 409],
  [ErreurMetier, 422],
]);

// Helpers de réponse, utilisés par les contrôleurs
export const ok = (corps) => ({ statut: 200, corps });
export const cree = (corps) => ({ statut: 201, corps });
export const sansContenu = () => ({ statut: 204 });

const TAILLE_MAX_CORPS = 1_000_000;

export class Routeur {
  #routes = [];
  #middlewaresGlobaux = [];
  #logger;

  constructor({ logger }) {
    this.#logger = logger;
  }

  utiliser(middleware) {
    this.#middlewaresGlobaux.push(middleware);
    return this;
  }

  get(chemin, ...fonctions) { return this.#ajouter('GET', chemin, fonctions); }
  post(chemin, ...fonctions) { return this.#ajouter('POST', chemin, fonctions); }
  put(chemin, ...fonctions) { return this.#ajouter('PUT', chemin, fonctions); }
  patch(chemin, ...fonctions) { return this.#ajouter('PATCH', chemin, fonctions); }
  delete(chemin, ...fonctions) { return this.#ajouter('DELETE', chemin, fonctions); }

  #ajouter(methode, chemin, fonctions) {
    this.#routes.push({ methode, motif: new URLPattern({ pathname: chemin }), fonctions });
    return this;
  }

  /** La fonction à passer à http.createServer */
  gestionnaire() {
    return (req, res) => this.#traiter(req, res);
  }

  async #traiter(req, res) {
    try {
      const url = new URL(req.url, 'http://localhost');
      req.chemin = url.pathname;
      req.query = Object.fromEntries(url.searchParams);

      for (const mw of this.#middlewaresGlobaux) await mw(req, res);

      const candidates = this.#routes.filter((r) => r.motif.test({ pathname: url.pathname }));
      if (candidates.length === 0) throw new ErreurHttp(404, `Route ${url.pathname} introuvable`);
      const route = candidates.find((r) => r.methode === req.method);
      if (!route) throw new ErreurHttp(405, `Méthode ${req.method} non autorisée sur ${url.pathname}`);

      req.params = route.motif.exec({ pathname: url.pathname }).pathname.groups;
      req.corps = ['POST', 'PUT', 'PATCH'].includes(req.method) ? await lireJson(req) : undefined;

      // Chaîne : middlewares de la route puis contrôleur. Le dernier résultat est la réponse.
      let resultat;
      for (const fonction of route.fonctions) resultat = await fonction(req, res);

      if (!res.writableEnded) envoyer(res, resultat?.statut ?? 200, resultat?.corps);
    } catch (err) {
      this.#gererErreur(err, res);
    }
  }

  #gererErreur(err, res) {
    let statut = 500;
    if (err instanceof ErreurHttp) statut = err.statut;
    else if (err instanceof ErreurApplication) {
      for (const [Classe, code] of STATUTS) if (err instanceof Classe) statut = code;
    }

    if (statut === 500) this.#logger.error(err.stack ?? err);
    const corps = {
      erreur: statut === 500 ? 'Erreur interne du serveur' : err.message,
      ...(err.details && { details: err.details }),
    };
    if (!res.headersSent) envoyer(res, statut, corps);
    else res.end();
  }
}

function envoyer(res, statut, corps) {
  if (statut === 204 || corps === undefined) {
    res.writeHead(statut).end();
    return;
  }
  const json = JSON.stringify(corps);
  res.writeHead(statut, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(json),
  });
  res.end(json);
}

async function lireJson(req) {
  const morceaux = [];
  let taille = 0;
  for await (const chunk of req) {
    taille += chunk.length;
    if (taille > TAILLE_MAX_CORPS) throw new ErreurHttp(413, 'Corps de requête trop volumineux');
    morceaux.push(chunk);
  }
  const texte = Buffer.concat(morceaux).toString('utf8');
  if (!texte) return {};
  try {
    return JSON.parse(texte);
  } catch {
    throw new ErreurValidation('Le corps de la requête n\'est pas un JSON valide');
  }
}
