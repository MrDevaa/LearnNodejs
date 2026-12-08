import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Query } from '@nestjs/common';
import { Roles } from '../commun/roles.js';
import { CreerLivreDto, EmprunterDto, FiltresLivresDto } from './livres.dto.js';
import { LivresService } from './livres.service.js';

@Controller('api/livres')
export class LivresController {
  constructor(private readonly livres: LivresService) {}

  @Get()
  lister(@Query() filtres: FiltresLivresDto) {
    return this.livres.lister(filtres);
  }

  // Déclarée avant ':id' pour que "retards" ne soit pas pris pour un id
  @Get('retards')
  @Roles('bibliothecaire')
  retards() {
    return this.livres.enRetard();
  }

  @Get(':id')
  obtenir(@Param('id', ParseIntPipe) id: number) {
    return this.livres.obtenir(id);
  }

  @Post()
  @Roles('bibliothecaire')
  creer(@Body() dto: CreerLivreDto) {
    return this.livres.creer(dto);
  }

  @Post(':id/emprunt')
  @Roles('bibliothecaire', 'lecteur')
  emprunter(@Param('id', ParseIntPipe) id: number, @Body() dto: EmprunterDto) {
    return this.livres.emprunter(id, dto.emprunteur);
  }

  @Post(':id/retour')
  @HttpCode(200) // POST renvoie 201 par défaut
  @Roles('bibliothecaire')
  rendre(@Param('id', ParseIntPipe) id: number) {
    return this.livres.rendre(id);
  }

  @Delete(':id')
  @HttpCode(204)
  @Roles('bibliothecaire')
  supprimer(@Param('id', ParseIntPipe) id: number) {
    this.livres.supprimer(id);
  }
}
