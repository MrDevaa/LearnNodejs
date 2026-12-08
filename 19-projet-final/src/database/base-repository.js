// Repository générique ABSTRAIT.
// Il fournit les opérations communes ; chaque repository concret indique sa table
// et comment convertir une ligne SQL en entité (et inversement).

export class BaseRepository {
  #db;
  #table;

  constructor(db, table) {
    if (new.target === BaseRepository) throw new TypeError('BaseRepository est abstrait');
    this.#db = db;
    this.#table = table; // nom de table fourni par le code (jamais par l'utilisateur)
  }

  get db() {
    return this.#db;
  }

  get table() {
    return this.#table;
  }

  /** @abstract Convertit une ligne SQL en entité */
  versEntite(_ligne) {
    throw new Error(`${this.constructor.name} doit implémenter versEntite()`);
  }

  trouverParId(id) {
    const ligne = this.#db.prepare(`SELECT * FROM ${this.#table} WHERE id = ?`).get(id);
    return ligne ? this.versEntite(ligne) : null;
  }

  trouverTout() {
    return this.#db.prepare(`SELECT * FROM ${this.#table} ORDER BY id`).all().map((l) => this.versEntite(l));
  }

  supprimerParId(id) {
    return this.#db.prepare(`DELETE FROM ${this.#table} WHERE id = ?`).run(id).changes > 0;
  }

  compter() {
    return this.#db.prepare(`SELECT COUNT(*) AS n FROM ${this.#table}`).get().n;
  }
}
