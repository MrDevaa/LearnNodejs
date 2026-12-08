// Plugin partagé (fastify-plugin) : décore l'app avec un stockage en mémoire.
// Dans une vraie application, ce serait la connexion à la base (voir module 24).

import fp from 'fastify-plugin';

class Stockage {
  evenements = new Map();
  inscriptions = new Map(); // evenementId -> Map(email -> inscription)
  #prochainId = 1;

  ajouterEvenement(donnees) {
    const evenement = { id: this.#prochainId++, ...donnees, creeLe: new Date().toISOString() };
    this.evenements.set(evenement.id, evenement);
    this.inscriptions.set(evenement.id, new Map());
    return evenement;
  }
}

export default fp(
  async (fastify, { evenements = [] }) => {
    const stockage = new Stockage();
    for (const e of evenements) stockage.ajouterEvenement(e);
    fastify.decorate('stockage', stockage);
  },
  { name: 'stockage' }, // nom utilisable dans "dependencies" d'autres plugins
);
