import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { Roles } from '../commun/roles.js';
import { CreerAuteurDto } from './auteurs.dto.js';
import { AuteursService } from './auteurs.service.js';

@Controller('api/auteurs')
export class AuteursController {
  constructor(private readonly auteurs: AuteursService) {}

  @Get()
  lister() {
    return this.auteurs.lister();
  }

  @Get(':id')
  obtenir(@Param('id', ParseIntPipe) id: number) {
    return this.auteurs.obtenir(id);
  }

  @Post()
  @Roles('bibliothecaire')
  creer(@Body() dto: CreerAuteurDto) {
    return this.auteurs.creer(dto);
  }
}
