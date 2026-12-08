// Un mini-routeur réutilisable, façon Express, en ~60 lignes.
// C'est exactement ce que fait Express en interne (en plus complet).

export class ErreurHttp extends Error {
  constructor(statut, message) {
    super(message);
    this.statut = statut;
  }
}

export class Routeur {
  #routes = [];
  #middlewares = [];

  utiliser(middleware) {
    this.#middlewares.push(middleware);
    return this;
  }

  #ajouter(methode, chemin, action) {
    this.#routes.push({ methode, motif: new URLPattern({ pathname: chemin }), action });
    return this;
  }
  get(chemin, action) { return this.#ajouter('GET', chemin, action); }
  post(chemin, action) { return this.#ajouter('POST', chemin, action); }
  put(chemin, action) { return this.#ajouter('PUT', chemin, action); }
  patch(chemin, action) { return this.#ajouter('PATCH', chemin, action); }
  delete(chemin, action) { return this.#ajouter('DELETE', chemin, action); }

  /** Renvoie la fonction à donner à http.createServer */
  gestionnaire() {
    return async (req, res) => {
      try {
        const url = new URL(req.url, 'http://localhost');
        req.query = Object.fromEntries(url.searchParams);
        for (const mw of this.#middlewares) await mw(req, res);

        const routesDuChemin = this.#routes.filter((r) => r.motif.test({ pathname: url.pathname }));
        if (routesDuChemin.length === 0) throw new ErreurHttp(404, 'Route introuvable');

        const route = routesDuChemin.find((r) => r.methode === req.method);
        if (!route) throw new ErreurHttp(405, 'Méthode non autorisée');

        req.params = route.motif.exec({ pathname: url.pathname }).pathname.groups;
        await route.action(req, res);
      } catch (err) {
        const statut = err instanceof ErreurHttp ? err.statut : 500;
        if (statut === 500) console.error(err);
        envoyerJson(res, statut, { erreur: statut === 500 ? 'Erreur interne' : err.message });
      }
    };
  }
}

export function envoyerJson(res, statut, donnees) {
  if (statut === 204) return res.writeHead(204).end();
  res.writeHead(statut, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(donnees));
}

export async function lireJson(req) {
  const morceaux = [];
  for await (const chunk of req) morceaux.push(chunk);
  try {
    return JSON.parse(Buffer.concat(morceaux).toString() || '{}');
  } catch {
    throw new ErreurHttp(400, 'JSON invalide');
  }
}
