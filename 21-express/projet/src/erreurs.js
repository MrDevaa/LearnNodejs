// Erreurs HTTP de l'application, traitées par le gestionnaire d'erreurs global (app.js)

export class HttpError extends Error {
  constructor(statut, message, details) {
    super(message);
    this.name = 'HttpError';
    this.statut = statut;
    this.details = details;
  }

  static introuvable(message = 'Ressource introuvable') {
    return new HttpError(404, message);
  }

  static conflit(message) {
    return new HttpError(409, message);
  }
}
