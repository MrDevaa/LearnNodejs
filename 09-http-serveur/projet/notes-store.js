// Stockage des notes en mémoire, avec sauvegarde dans un fichier JSON.

import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const FICHIER = join(import.meta.dirname, 'tmp-notes.json');

export class NotesStore {
  #notes = new Map();

  async charger() {
    try {
      const liste = JSON.parse(await readFile(FICHIER, 'utf8'));
      for (const note of liste) this.#notes.set(note.id, note);
    } catch (err) {
      if (err.code !== 'ENOENT') throw err;
    }
  }

  async #sauvegarder() {
    await writeFile(FICHIER, JSON.stringify([...this.#notes.values()], null, 2));
  }

  lister() {
    return [...this.#notes.values()].toSorted((a, b) => b.creeLe.localeCompare(a.creeLe));
  }

  trouver(id) {
    return this.#notes.get(id);
  }

  async creer({ titre, contenu = '' }) {
    const note = { id: crypto.randomUUID(), titre, contenu, creeLe: new Date().toISOString() };
    this.#notes.set(note.id, note);
    await this.#sauvegarder();
    return note;
  }

  async modifier(id, changements) {
    const note = this.#notes.get(id);
    if (!note) return null;
    Object.assign(note, changements, { modifieLe: new Date().toISOString() });
    await this.#sauvegarder();
    return note;
  }

  async supprimer(id) {
    const existait = this.#notes.delete(id);
    if (existait) await this.#sauvegarder();
    return existait;
  }
}
