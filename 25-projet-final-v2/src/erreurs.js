// Erreurs métier. Fastify lit "statusCode" : le gestionnaire d'erreurs n'a rien à traduire.

export class ErreurApplication extends Error {
  constructor(statusCode, message) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
  }
}

export class ErreurIntrouvable extends ErreurApplication {
  constructor(message = 'Ressource introuvable') {
    super(404, message);
  }
}

export class ErreurConflit extends ErreurApplication {
  constructor(message) {
    super(409, message);
  }
}

/** Règle métier violée (ex : terminer une tâche déjà terminée) */
export class ErreurMetier extends ErreurApplication {
  constructor(message) {
    super(422, message);
  }
}

export class ErreurAuthentification extends ErreurApplication {
  constructor(message = 'Email ou mot de passe incorrect') {
    super(401, message);
  }
}
