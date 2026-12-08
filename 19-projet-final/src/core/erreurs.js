// Exceptions MÉTIER de l'application.
// Elles ne connaissent rien du HTTP : c'est le routeur qui les traduit en codes HTTP (gestionnaire d'erreurs global).

export class ErreurApplication extends Error {
  constructor(message, details) {
    super(message);
    this.name = this.constructor.name;
    this.details = details;
  }
}

/** Données invalides -> 400 */
export class ErreurValidation extends ErreurApplication {}

/** Non authentifié ou jeton invalide -> 401 */
export class ErreurAuthentification extends ErreurApplication {}

/** Ressource inexistante (ou appartenant à quelqu'un d'autre) -> 404 */
export class ErreurIntrouvable extends ErreurApplication {}

/** Conflit avec l'état existant (ex : email déjà utilisé) -> 409 */
export class ErreurConflit extends ErreurApplication {}

/** Règle métier violée (ex : terminer une tâche déjà terminée) -> 422 */
export class ErreurMetier extends ErreurApplication {}
