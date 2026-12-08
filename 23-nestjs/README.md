# 23 – NestJS

**NestJS** est un framework **TypeScript** très structuré, inspiré d'Angular. Il impose une
architecture claire, idéale pour les grosses applications et les équipes :

- **Modules** : découpent l'application par fonctionnalité.
- **Contrôleurs** : reçoivent les requêtes HTTP.
- **Providers / services** : la logique métier, fournie par **injection de dépendances**.
- **Décorateurs** (`@Controller`, `@Get`, `@Injectable`…) : décrivent le rôle de chaque classe.

Il fonctionne au-dessus d'Express (par défaut) ou de Fastify. Tout ce que tu as appris aux
modules 16 à 19 (POO, couches, injection de dépendances, design patterns) est **exactement**
ce que Nest automatise.

```bash
cd 23-nestjs
npm install
npm run build                       # compile src/ (TypeScript) vers dist/
node dist/exemples/01-bonjour.js    # lancer un exemple
npm run dev                         # compiler + lancer le projet
npm test                            # compiler + tests
```

> ⚠ Contrairement aux modules 12 et 17, on **compile** avec `tsc` : Nest utilise des
> **décorateurs** et `emitDecoratorMetadata`, que le *type stripping* de Node ne gère pas.
> Voir [tsconfig.json](tsconfig.json).

## Les briques de Nest

| Brique | Décorateur | Rôle |
|--------|-----------|------|
| Module | `@Module({ imports, controllers, providers, exports })` | Regroupe une fonctionnalité |
| Contrôleur | `@Controller('livres')`, `@Get()`, `@Post()`, `@Param()`, `@Body()`, `@Query()` | Routes HTTP |
| Provider | `@Injectable()` | Service injectable dans les constructeurs |
| DTO + validation | `class-validator` : `@IsString()`, `@Min()`… + `ValidationPipe` | Valider les entrées |
| Pipe | `ParseIntPipe`, `ValidationPipe` | Transformer / valider un paramètre |
| Guard | `@UseGuards(MonGuard)` | Autoriser ou refuser (authentification, rôles) |
| Intercepteur | `@UseInterceptors(...)` | Avant/après le handler (logs, cache, format) |
| Filtre d'exceptions | `@Catch()` | Transformer les erreurs en réponses HTTP |
| Middleware | `configure(consumer)` | Comme les middlewares Express |

### Cycle d'une requête

```
Middleware → Guard → Intercepteur (avant) → Pipe → Handler du contrôleur → Intercepteur (après)
                                    (exception à n'importe quel moment) → Filtre d'exceptions
```

### Exceptions HTTP intégrées

`NotFoundException` (404), `BadRequestException` (400), `UnauthorizedException` (401),
`ForbiddenException` (403), `ConflictException` (409)… : il suffit de les lever.

## Les fichiers de ce module

| Fichier | Contenu |
|---------|---------|
| [src/exemples/01-bonjour.ts](src/exemples/01-bonjour.ts) | Module, contrôleur, service dans un seul fichier |
| [src/exemples/02-injection.ts](src/exemples/02-injection.ts) | Providers : classe, `useValue`, `useFactory`, jetons, modules qui s'exportent des services |
| [src/exemples/03-validation.ts](src/exemples/03-validation.ts) | DTO, `class-validator`, `ValidationPipe`, `ParseIntPipe` |
| [src/exemples/04-guards-intercepteurs.ts](src/exemples/04-guards-intercepteurs.ts) | Middleware, guard, intercepteur, filtre d'exceptions, décorateur personnalisé |
| [src/projet/](src/projet/) | **Projet** : API de bibliothèque (auteurs + livres + emprunts), rôles, tests |

## Exercices

1. Ajoute au projet un module `membres` et relie les emprunts à un membre.
2. Crée un intercepteur qui ajoute `{ data, duree }` autour de chaque réponse.
3. Passe le projet sur Fastify avec `@nestjs/platform-fastify` (une seule ligne change dans `main.ts`).
