// Le module racine : assemble les modules de fonctionnalité et les éléments globaux.

import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AuteursModule } from './auteurs/auteurs.module.js';
import { LivresModule } from './livres/livres.module.js';
import { RolesGuard } from './commun/roles.js';

@Module({
  imports: [AuteursModule, LivresModule],
  providers: [
    // Guard GLOBAL déclaré comme provider : il peut ainsi recevoir des injections (Reflector)
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
