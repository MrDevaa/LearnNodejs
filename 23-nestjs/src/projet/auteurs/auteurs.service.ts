import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { Auteur, CreerAuteurDto } from './auteurs.dto.js';

@Injectable()
export class AuteursService {
  private readonly auteurs = new Map<number, Auteur>();
  private prochainId = 1;

  constructor() {
    this.creer({ nom: 'Victor Hugo', anneeNaissance: 1802 });
    this.creer({ nom: 'Albert Camus', anneeNaissance: 1913 });
  }

  lister(): Auteur[] {
    return [...this.auteurs.values()];
  }

  obtenir(id: number): Auteur {
    const auteur = this.auteurs.get(id);
    if (!auteur) throw new NotFoundException(`Auteur ${id} introuvable`);
    return auteur;
  }

  creer(dto: CreerAuteurDto): Auteur {
    if (this.lister().some((a) => a.nom.toLowerCase() === dto.nom.toLowerCase())) {
      throw new ConflictException(`L'auteur "${dto.nom}" existe déjà`);
    }
    const auteur = { id: this.prochainId++, ...dto };
    this.auteurs.set(auteur.id, auteur);
    return auteur;
  }
}
