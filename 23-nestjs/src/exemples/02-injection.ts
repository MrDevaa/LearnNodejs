// Lancer : cd 23-nestjs && npm run build && node dist/exemples/02-injection.js
// Aucun serveur HTTP : on crée seulement le conteneur d'injection (createApplicationContext)
// pour voir comment Nest fabrique et relie les objets.

import 'reflect-metadata';
import { Inject, Injectable, Module, type OnModuleInit, type OnApplicationShutdown } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

// ============ Module "partagé" : il EXPORTE un service ============

@Injectable()
class Horloge {
  maintenant() {
    return new Date().toLocaleTimeString('fr-FR');
  }
}

@Module({
  providers: [Horloge],
  exports: [Horloge], // sans exports, les autres modules ne pourraient pas l'injecter
})
class OutilsModule {}

// ============ Différentes façons de déclarer un provider ============

// Un jeton (token) pour les valeurs qui ne sont pas des classes
const CONFIG = Symbol('CONFIG');
const CONNEXION = 'CONNEXION';

interface Config {
  nomBase: string;
  niveauLog: 'debug' | 'info';
}

@Injectable()
class Logger {
  // @Inject(jeton) : injection par jeton (pas de type de classe à utiliser)
  constructor(@Inject(CONFIG) private readonly config: Config) {}
  log(message: string) {
    console.log(`[${this.config.niveauLog}] ${message}`);
  }
}

@Injectable()
class UtilisateursService implements OnModuleInit, OnApplicationShutdown {
  constructor(
    private readonly logger: Logger, // injection par TYPE (classe)
    private readonly horloge: Horloge, // vient du module importé
    @Inject(CONNEXION) private readonly connexion: { requete: (sql: string) => string },
  ) {}

  // Hooks de cycle de vie
  onModuleInit() {
    this.logger.log(`UtilisateursService prêt à ${this.horloge.maintenant()}`);
  }
  onApplicationShutdown(signal?: string) {
    this.logger.log(`Arrêt de l'application (${signal ?? 'close()'})`);
  }

  lister() {
    return this.connexion.requete('SELECT * FROM utilisateurs');
  }
}

@Module({
  imports: [OutilsModule],
  providers: [
    // 1) Classe : forme courte de { provide: Logger, useClass: Logger }
    Logger,
    UtilisateursService,
    // 2) useValue : une valeur toute prête
    { provide: CONFIG, useValue: { nomBase: 'demo.db', niveauLog: 'info' } satisfies Config },
    // 3) useFactory : une fonction qui fabrique la valeur (peut être async, peut recevoir des dépendances)
    {
      provide: CONNEXION,
      inject: [CONFIG, Logger],
      useFactory: async (config: Config, logger: Logger) => {
        await new Promise((r) => setTimeout(r, 50)); // simule une connexion
        logger.log(`Connecté à ${config.nomBase}`);
        return { requete: (sql: string) => `résultat de "${sql}" sur ${config.nomBase}` };
      },
    },
  ],
})
class AppModule {}

const contexte = await NestFactory.createApplicationContext(AppModule, { logger: false });

const service = contexte.get(UtilisateursService);
console.log(service.lister());

// Par défaut les providers sont des SINGLETONS : toujours la même instance
console.log('Même instance ?', contexte.get(Logger) === contexte.get(Logger));

await contexte.close(); // déclenche onApplicationShutdown
