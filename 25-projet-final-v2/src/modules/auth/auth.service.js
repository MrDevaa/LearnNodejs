// Service d'authentification : inscription, connexion, profil.

import { eq } from 'drizzle-orm';
import { utilisateurs } from '../../db/schema.js';
import { hacherMotDePasse, verifierMotDePasse } from '../../plugins/auth.js';
import { ErreurAuthentification, ErreurConflit, ErreurIntrouvable } from '../../erreurs.js';

const publique = ({ motDePasseHash, ...u }) => u; // ne jamais exposer le hash

export class AuthService {
  #db;

  constructor(db) {
    this.#db = db;
  }

  async inscrire({ email, nom, motDePasse }) {
    const emailNormalise = email.trim().toLowerCase();
    const existant = await this.#db.query.utilisateurs.findFirst({ where: eq(utilisateurs.email, emailNormalise) });
    if (existant) throw new ErreurConflit('Cet email est déjà utilisé');

    const [u] = await this.#db
      .insert(utilisateurs)
      .values({ email: emailNormalise, nom: nom.trim(), motDePasseHash: await hacherMotDePasse(motDePasse) })
      .returning();
    return publique(u);
  }

  /** Renvoie l'utilisateur si les identifiants sont bons (le jeton est signé par la route) */
  async verifierIdentifiants({ email, motDePasse }) {
    const u = await this.#db.query.utilisateurs.findFirst({ where: eq(utilisateurs.email, email.trim().toLowerCase()) });
    // Même message dans les deux cas : on ne révèle pas si l'email existe
    if (!u || !(await verifierMotDePasse(motDePasse, u.motDePasseHash))) throw new ErreurAuthentification();
    return publique(u);
  }

  async profil(id) {
    const u = await this.#db.query.utilisateurs.findFirst({ where: eq(utilisateurs.id, id) });
    if (!u) throw new ErreurIntrouvable('Utilisateur introuvable');
    return publique(u);
  }
}
