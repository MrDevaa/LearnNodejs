// CONTRÔLEUR : traduit HTTP <-> appels de service.
// Il ne contient AUCUNE logique métier.

import { ok, cree } from '../../core/routeur.js';

export class AuthController {
  #authService;

  constructor({ authService }) {
    this.#authService = authService;
  }

  // Champs "fonction fléchée" : this reste lié à l'instance quand le routeur les appelle
  inscription = async (req) => cree(await this.#authService.inscrire(req.corps));

  connexion = async (req) => ok(await this.#authService.connecter(req.corps));

  moi = (req) => ok(this.#authService.profil(req.utilisateur.sub));

  enregistrerRoutes(routeur, authentifie) {
    routeur.post('/api/auth/inscription', this.inscription);
    routeur.post('/api/auth/connexion', this.connexion);
    routeur.get('/api/auth/moi', authentifie, this.moi);
  }
}

/** Middleware : exige un jeton valide et place son contenu dans req.utilisateur */
export function exigerAuthentification(authService) {
  return (req) => {
    req.utilisateur = authService.authentifier(req.headers.authorization);
  };
}
