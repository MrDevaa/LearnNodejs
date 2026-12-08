import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { AuteursService } from '../auteurs/auteurs.service.js';
import type { CreerLivreDto, FiltresLivresDto, Livre } from './livres.dto.js';

export const DUREE_EMPRUNT_JOURS = 21;

@Injectable()
export class LivresService {
  private readonly livres = new Map<number, Livre>();
  private prochainId = 1;

  // AuteursService est injecté : il vient du module Auteurs (qui l'exporte)
  constructor(private readonly auteurs: AuteursService) {}

  lister({ auteurId, disponible, q }: FiltresLivresDto = {}) {
    return [...this.livres.values()]
      .filter(
        (l) =>
          (auteurId === undefined || l.auteurId === auteurId) &&
          (disponible === undefined || (l.emprunt === null) === disponible) &&
          (!q || l.titre.toLowerCase().includes(q.toLowerCase())),
      )
      .map((l) => this.avecAuteur(l));
  }

  obtenir(id: number) {
    return this.avecAuteur(this.trouver(id));
  }

  creer(dto: CreerLivreDto) {
    this.auteurs.obtenir(dto.auteurId); // lève 404 si l'auteur n'existe pas
    if ([...this.livres.values()].some((l) => l.isbn === dto.isbn)) {
      throw new ConflictException(`Un livre avec l'ISBN ${dto.isbn} existe déjà`);
    }
    const livre: Livre = { id: this.prochainId++, ...dto, emprunt: null };
    this.livres.set(livre.id, livre);
    return this.avecAuteur(livre);
  }

  emprunter(id: number, emprunteur: string, maintenant = new Date()) {
    const livre = this.trouver(id);
    if (livre.emprunt) throw new ConflictException(`"${livre.titre}" est déjà emprunté`);
    const retour = new Date(maintenant.getTime() + DUREE_EMPRUNT_JOURS * 86_400_000);
    livre.emprunt = { emprunteur, le: maintenant.toISOString(), retourPrevu: retour.toISOString() };
    return this.avecAuteur(livre);
  }

  rendre(id: number) {
    const livre = this.trouver(id);
    if (!livre.emprunt) throw new ConflictException(`"${livre.titre}" n'est pas emprunté`);
    livre.emprunt = null;
    return this.avecAuteur(livre);
  }

  enRetard(maintenant = new Date()) {
    return this.lister().filter((l) => l.emprunt && new Date(l.emprunt.retourPrevu) < maintenant);
  }

  supprimer(id: number) {
    const livre = this.trouver(id);
    if (livre.emprunt) throw new ConflictException('Impossible de supprimer un livre emprunté');
    this.livres.delete(id);
  }

  private trouver(id: number): Livre {
    const livre = this.livres.get(id);
    if (!livre) throw new NotFoundException(`Livre ${id} introuvable`);
    return livre;
  }

  private avecAuteur(livre: Livre) {
    return { ...livre, auteur: this.auteurs.obtenir(livre.auteurId).nom };
  }
}
