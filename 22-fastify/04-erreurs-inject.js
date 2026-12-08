// Lancer : node 22-fastify/04-erreurs-inject.js
// Aucun serveur n'est démarré : app.inject() simule des requêtes HTTP en mémoire.
// C'est la façon recommandée de tester une application Fastify (rapide, pas de port).

import Fastify from 'fastify';

function construireApp() {
  const app = Fastify();

  class ErreurMetier extends Error {
    constructor(statut, message) {
      super(message);
      this.statusCode = statut; // Fastify utilise statusCode automatiquement
    }
  }

  const stock = new Map([['pomme', 3]]);

  app.post(
    '/acheter/:produit',
    { schema: { body: { type: 'object', required: ['quantite'], properties: { quantite: { type: 'integer', minimum: 1 } } } } },
    async (request) => {
      const { produit } = request.params;
      const { quantite } = request.body;
      if (!stock.has(produit)) throw new ErreurMetier(404, `Produit ${produit} inconnu`);
      if (stock.get(produit) < quantite) throw new ErreurMetier(409, `Stock insuffisant pour ${produit}`);
      stock.set(produit, stock.get(produit) - quantite);
      return { produit, restant: stock.get(produit) };
    },
  );

  app.get('/bug', async () => {
    throw new Error('détail interne à ne pas montrer');
  });

  // Gestionnaire d'erreurs : validation, erreurs métier, bugs
  app.setErrorHandler((err, request, reply) => {
    if (err.validation) {
      return reply.code(400).send({ erreur: 'Données invalides', details: err.validation.map((v) => v.message) });
    }
    const statut = err.statusCode ?? 500;
    if (statut >= 500) request.log.error(err);
    reply.code(statut).send({ erreur: statut >= 500 ? 'Erreur interne' : err.message });
  });

  app.setNotFoundHandler((request, reply) => {
    reply.code(404).send({ erreur: `Route ${request.method} ${request.url} introuvable` });
  });

  return app;
}

const app = construireApp();

const scenarios = [
  { method: 'POST', url: '/acheter/pomme', payload: { quantite: 2 } },
  { method: 'POST', url: '/acheter/pomme', payload: { quantite: 2 } }, // il n'en reste qu'une
  { method: 'POST', url: '/acheter/poire', payload: { quantite: 1 } },
  { method: 'POST', url: '/acheter/pomme', payload: { quantite: 0 } },
  { method: 'GET', url: '/bug' },
  { method: 'GET', url: '/inexistant' },
];

for (const s of scenarios) {
  const reponse = await app.inject(s); // { statusCode, headers, body, json() }
  console.log(`${s.method} ${s.url} ${JSON.stringify(s.payload ?? '')}`.padEnd(48), '->', reponse.statusCode, reponse.json());
}

await app.close();
