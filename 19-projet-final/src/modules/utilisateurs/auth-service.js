// SERVICE : la logique métier de l'authentification.
// Il ne connaît ni HTTP ni SQL : il reçoit ses dépendances par le constructeur.

import { Utilisateur } from './utilisateur.js';
import { valider } from '../../core/validation.js';
import { hacherMotDePasse, verifierMotDePasse } from '../../core/securite.js';
import { ErreurAuthentification, ErreurConflit, ErreurIntrouvable } from '../../core/erreurs.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SCHEMA_INSCRIPTION = {
  email: { type: 'string', requis: true, max: 254, motif: EMAIL, messageMotif: 'email invalide' },
  nom: { type: 'string', requis: true, min: 2, max: 60 },
  motDePasse: {
    type: 'string', requis: true, min: 8, max: 128,
    motif: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    messageMotif: 'au moins une minuscule, une majuscule et un chiffre',
  },
};

const SCHEMA_CONNEXION = {
  email: { type: 'string', requis: true },
  motDePasse: { type: 'string', requis: true },
};

export class AuthService {
  #utilisateurRepository;
  #serviceJeton;

  constructor({ utilisateurRepository, serviceJeton }) {
    this.#utilisateurRepository = utilisateurRepository;
    this.#serviceJeton = serviceJeton;
  }

  async inscrire(donnees) {
    const { email, nom, motDePasse } = valider(donnees, SCHEMA_INSCRIPTION);
    if (this.#utilisateurRepository.trouverParEmail(email)) {
      throw new ErreurConflit('Un compte existe déjà avec cet email');
    }
    const utilisateur = new Utilisateur({ email, nom, motDePasseHash: await hacherMotDePasse(motDePasse) });
    return this.#utilisateurRepository.sauvegarder(utilisateur);
  }

  async connecter(donnees) {
    const { email, motDePasse } = valider(donnees, SCHEMA_CONNEXION);
    const utilisateur = this.#utilisateurRepository.trouverParEmail(email);
    // Même message dans les deux cas : on ne révèle pas si l'email existe
    if (!utilisateur || !(await verifierMotDePasse(motDePasse, utilisateur.motDePasseHash))) {
      throw new ErreurAuthentification('Email ou mot de passe incorrect');
    }
    const jeton = this.#serviceJeton.generer({ sub: utilisateur.id, email: utilisateur.email });
    return { jeton, utilisateur };
  }

  /** Vérifie l'en-tête "Authorization: Bearer <jeton>" et renvoie le contenu du jeton */
  authentifier(enTeteAuthorization) {
    if (!enTeteAuthorization?.startsWith('Bearer ')) {
      throw new ErreurAuthentification('Authentification requise (en-tête Authorization: Bearer <jeton>)');
    }
    return this.#serviceJeton.verifier(enTeteAuthorization.slice('Bearer '.length));
  }

  profil(utilisateurId) {
    const utilisateur = this.#utilisateurRepository.trouverParId(utilisateurId);
    if (!utilisateur) throw new ErreurIntrouvable('Utilisateur introuvable');
    return utilisateur;
  }
}
