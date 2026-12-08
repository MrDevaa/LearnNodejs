// ENTITÉ Utilisateur.

export class Utilisateur {
  #id;
  #email;
  #nom;
  #motDePasseHash;
  #creeLe;

  constructor({ id = null, email, nom, motDePasseHash, creeLe = new Date() }) {
    this.#id = id;
    this.#email = email.toLowerCase();
    this.#nom = nom;
    this.#motDePasseHash = motDePasseHash;
    this.#creeLe = creeLe;
  }

  get id() { return this.#id; }
  get email() { return this.#email; }
  get nom() { return this.#nom; }
  get motDePasseHash() { return this.#motDePasseHash; }
  get creeLe() { return this.#creeLe; }

  /** Appelé par le repository après l'INSERT */
  attribuerId(id) {
    if (this.#id !== null) throw new Error('Id déjà attribué');
    this.#id = id;
  }

  /** Ce qui est envoyé au client : JAMAIS le hash du mot de passe */
  toJSON() {
    return { id: this.#id, email: this.#email, nom: this.#nom, creeLe: this.#creeLe.toISOString() };
  }
}
