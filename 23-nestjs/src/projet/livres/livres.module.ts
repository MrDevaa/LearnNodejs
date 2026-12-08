import { Module } from '@nestjs/common';
import { AuteursModule } from '../auteurs/auteurs.module.js';
import { LivresController } from './livres.controller.js';
import { LivresService } from './livres.service.js';

@Module({
  imports: [AuteursModule], // donne accès à AuteursService (exporté)
  controllers: [LivresController],
  providers: [LivresService],
})
export class LivresModule {}
