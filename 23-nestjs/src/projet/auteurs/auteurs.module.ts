import { Module } from '@nestjs/common';
import { AuteursController } from './auteurs.controller.js';
import { AuteursService } from './auteurs.service.js';

@Module({
  controllers: [AuteursController],
  providers: [AuteursService],
  exports: [AuteursService], // le module Livres en a besoin pour vérifier les auteurs
})
export class AuteursModule {}
