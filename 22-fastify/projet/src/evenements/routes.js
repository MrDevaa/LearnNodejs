// Plugin ENCAPSULÉ : toutes les routes /api/evenements.
// Les données reçues sont déjà validées par les schémas : pas de vérification manuelle ici.

import * as schemas from './schemas.js';

class ErreurHttp extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

export default async function routesEvenements(fastify) {
  const { stockage } = fastify;

  /** Ajoute les champs calculés (places restantes, complet) */
  const versVue = (e) => {
    const inscrits = stockage.inscriptions.get(e.id).size;
    return { ...e, placesRestantes: e.places - inscrits, complet: inscrits >= e.places };
  };

  const trouver = (id) => {
    const e = stockage.evenements.get(id);
    if (!e) throw new ErreurHttp(404, `Événement ${id} introuvable`);
    return e;
  };

  fastify.get('/', { schema: schemas.lister }, async (request) => {
    const { lieu, disponibles } = request.query;
    return [...stockage.evenements.values()]
      .map(versVue)
      .filter((e) => (!lieu || e.lieu.toLowerCase() === lieu.toLowerCase()) && (!disponibles || !e.complet))
      .toSorted((a, b) => a.date.localeCompare(b.date));
  });

  fastify.get('/:id', { schema: schemas.obtenir }, async (request) => versVue(trouver(request.params.id)));

  // preHandler : le hook d'authentification ne s'applique qu'à cette route
  fastify.post('/', { schema: schemas.creer, preHandler: fastify.exigerOrganisateur }, async (request, reply) => {
    if (new Date(request.body.date) <= new Date()) throw new ErreurHttp(400, 'La date doit être dans le futur');
    reply.code(201);
    return versVue(stockage.ajouterEvenement(request.body));
  });

  fastify.post('/:id/inscriptions', { schema: schemas.inscrire }, async (request, reply) => {
    const evenement = trouver(request.params.id);
    const inscrits = stockage.inscriptions.get(evenement.id);
    const email = request.body.email.toLowerCase();
    if (inscrits.has(email)) throw new ErreurHttp(409, 'Déjà inscrit à cet événement');
    if (inscrits.size >= evenement.places) throw new ErreurHttp(409, 'Événement complet');

    const inscription = { evenementId: evenement.id, nom: request.body.nom, email, inscritLe: new Date().toISOString() };
    inscrits.set(email, inscription);
    request.log.info({ evenement: evenement.id, email }, 'nouvelle inscription');
    reply.code(201);
    return inscription;
  });

  fastify.delete('/:id/inscriptions/:email', { schema: schemas.desinscrire }, async (request, reply) => {
    const inscrits = stockage.inscriptions.get(trouver(request.params.id).id);
    if (!inscrits.delete(request.params.email.toLowerCase())) throw new ErreurHttp(404, 'Inscription introuvable');
    reply.code(204);
  });

  fastify.get(
    '/:id/participants',
    { schema: schemas.participants, preHandler: fastify.exigerOrganisateur },
    async (request) => {
      const evenement = trouver(request.params.id);
      const liste = [...stockage.inscriptions.get(evenement.id).values()];
      return { evenement: evenement.titre, total: liste.length, participants: liste };
    },
  );
}
