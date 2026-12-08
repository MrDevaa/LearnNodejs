// Lancer : node 18-design-patterns/08-injection-dependances.js
//
// INJECTION DE DÉPENDANCES (DI) : une classe ne crée pas ses dépendances, on les lui DONNE.
// Avantages : couplage faible, tests faciles (on injecte des faux), configuration centralisée.
// Des frameworks comme NestJS le font automatiquement ; ici on code un mini-conteneur en 40 lignes.

class Conteneur {
  #fabriques = new Map();
  #singletons = new Map();
  #enCours = new Set();

  /** Enregistre une fabrique. scope : 'singleton' (une instance) ou 'prototype' (nouvelle à chaque fois) */
  enregistrer(nom, fabrique, { scope = 'singleton' } = {}) {
    this.#fabriques.set(nom, { fabrique, scope });
    return this;
  }

  resoudre(nom) {
    const definition = this.#fabriques.get(nom);
    if (!definition) throw new Error(`Aucune dépendance "${nom}" enregistrée`);
    if (definition.scope === 'singleton' && this.#singletons.has(nom)) return this.#singletons.get(nom);

    if (this.#enCours.has(nom)) throw new Error(`Dépendance circulaire détectée sur "${nom}"`);
    this.#enCours.add(nom);
    try {
      const instance = definition.fabrique(this); // la fabrique résout ses propres dépendances
      if (definition.scope === 'singleton') this.#singletons.set(nom, instance);
      return instance;
    } finally {
      this.#enCours.delete(nom);
    }
  }
}

// --- Les classes ne connaissent que leurs dépendances, reçues dans le constructeur ---
class Logger {
  log(msg) { console.log(`[${new Date().toLocaleTimeString('fr-FR')}] ${msg}`); }
}

class UtilisateurRepository {
  #donnees = new Map();
  constructor(logger) { this.logger = logger; }
  sauvegarder(u) {
    this.#donnees.set(u.email, u);
    this.logger.log(`Repository : ${u.email} sauvegardé`);
    return u;
  }
  existe(email) { return this.#donnees.has(email); }
}

class EmailService {
  constructor(logger, config) {
    this.logger = logger;
    this.expediteur = config.expediteur;
  }
  envoyer(a, sujet) { this.logger.log(`Email de ${this.expediteur} à ${a} : "${sujet}"`); }
}

class InscriptionService {
  constructor(repository, emailService) {
    this.repository = repository;
    this.emailService = emailService;
  }
  inscrire(email) {
    if (this.repository.existe(email)) throw new Error(`${email} déjà inscrit`);
    const u = this.repository.sauvegarder({ email, date: new Date() });
    this.emailService.envoyer(email, 'Bienvenue !');
    return u;
  }
}

// --- Configuration du conteneur ---
const conteneur = new Conteneur()
  .enregistrer('config', () => ({ expediteur: 'noreply@nodecorp.fr' }))
  .enregistrer('logger', () => new Logger())
  .enregistrer('utilisateurRepository', (c) => new UtilisateurRepository(c.resoudre('logger')))
  .enregistrer('emailService', (c) => new EmailService(c.resoudre('logger'), c.resoudre('config')))
  .enregistrer('inscriptionService', (c) =>
    new InscriptionService(c.resoudre('utilisateurRepository'), c.resoudre('emailService')));

const inscription = conteneur.resoudre('inscriptionService');
inscription.inscrire('ana@ex.com');
try {
  inscription.inscrire('ana@ex.com');
} catch (err) {
  console.log('❌', err.message);
}
console.log('Même logger partout (singleton) ?', conteneur.resoudre('logger') === inscription.repository.logger);

// --- Le gros avantage : les TESTS. On remplace les dépendances par des faux ---
const fauxRepo = { existe: () => false, sauvegarder: (u) => u };
const emailsEnvoyes = [];
const fauxEmail = { envoyer: (a) => emailsEnvoyes.push(a) };
new InscriptionService(fauxRepo, fauxEmail).inscrire('test@ex.com');
console.log('Test avec des faux : emails envoyés =', emailsEnvoyes);
