// Lancer : cd 23-nestjs && npm run build && node dist/exemples/01-bonjour.js
// Puis : curl http://localhost:3000/salutations
//        curl http://localhost:3000/salutations/Ana?langue=en
//        curl -X POST http://localhost:3000/salutations -H "Content-Type: application/json" -d "{\"langue\":\"de\",\"mot\":\"Hallo\"}"

import 'reflect-metadata'; // nécessaire pour l'injection de dépendances par type
import { Body, Controller, Get, Injectable, Module, NotFoundException, Param, Post, Query } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

// --- 1) Le SERVICE : la logique métier. @Injectable() le rend injectable. ---
@Injectable()
class SalutationsService {
  private readonly mots = new Map([
    ['fr', 'Bonjour'],
    ['en', 'Hello'],
    ['es', 'Hola'],
  ]);

  langues(): string[] {
    return [...this.mots.keys()];
  }

  saluer(nom: string, langue = 'fr'): string {
    const mot = this.mots.get(langue);
    if (!mot) throw new NotFoundException(`Langue "${langue}" inconnue`); // -> réponse 404 automatique
    return `${mot} ${nom} !`;
  }

  ajouter(langue: string, mot: string) {
    this.mots.set(langue, mot);
    return { langue, mot };
  }
}

// --- 2) Le CONTRÔLEUR : les routes. Le service est INJECTÉ par le constructeur. ---
@Controller('salutations') // préfixe : /salutations
class SalutationsController {
  // "private readonly service" : Nest crée le service et le passe ici tout seul
  constructor(private readonly service: SalutationsService) {}

  @Get() // GET /salutations
  lister() {
    return { langues: this.service.langues() }; // objet renvoyé = JSON
  }

  @Get(':nom') // GET /salutations/:nom?langue=en
  saluer(@Param('nom') nom: string, @Query('langue') langue?: string) {
    return { message: this.service.saluer(nom, langue) };
  }

  @Post() // POST /salutations (statut 201 par défaut)
  ajouter(@Body() corps: { langue: string; mot: string }) {
    return this.service.ajouter(corps.langue, corps.mot);
  }
}

// --- 3) Le MODULE : déclare qui fait partie de l'application ---
@Module({
  controllers: [SalutationsController],
  providers: [SalutationsService],
})
class AppModule {}

// --- 4) Démarrage ---
const app = await NestFactory.create(AppModule); // Nest affiche les routes détectées
app.enableShutdownHooks(); // arrêt propre sur Ctrl+C
await app.listen(Number(process.env.PORT ?? 3000));
console.log('🚀 http://localhost:3000/salutations');
