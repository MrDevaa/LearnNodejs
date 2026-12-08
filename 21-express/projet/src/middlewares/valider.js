// Middleware de validation générique avec Zod.
// Usage : router.post('/', valider({ body: schemaCreation }), controleur.creer)

import { HttpError } from '../erreurs.js';

export function valider({ body, query, params }) {
  return (req, res, next) => {
    const erreurs = [];
    for (const [source, schema] of Object.entries({ body, query, params })) {
      if (!schema) continue;
      const resultat = schema.safeParse(req[source] ?? {});
      if (resultat.success) {
        // req.query est en lecture seule en Express 5 : on range les données validées à part
        req.valide = { ...req.valide, [source]: resultat.data };
      } else {
        for (const i of resultat.error.issues) erreurs.push({ source, champ: i.path.join('.'), message: i.message });
      }
    }
    if (erreurs.length) return next(new HttpError(400, 'Données invalides', erreurs));
    next();
  };
}
