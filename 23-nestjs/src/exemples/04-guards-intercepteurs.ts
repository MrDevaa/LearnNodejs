// Lancer : cd 23-nestjs && npm run build && node dist/exemples/04-guards-intercepteurs.js
// Tester :
//   curl http://localhost:3000/documents                                   -> public
//   curl -X DELETE http://localhost:3000/documents/1                       -> 401 (pas de jeton)
//   curl -X DELETE http://localhost:3000/documents/1 -H "Authorization: Bearer jeton-lecteur" -> 403
//   curl -X DELETE http://localhost:3000/documents/1 -H "Authorization: Bearer jeton-admin"   -> 200
//   curl http://localhost:3000/documents/plantage                          -> 500 formaté par le filtre

import 'reflect-metadata';
import {
  type ArgumentsHost, type CallHandler, Catch, type CanActivate, Controller, Delete, type ExceptionFilter,
  type ExecutionContext, ForbiddenException, Get, HttpException, Injectable, type MiddlewareConsumer, Module,
  type NestInterceptor, type NestMiddleware, Param, SetMetadata, UnauthorizedException, UseGuards,
  UseInterceptors, createParamDecorator,
} from '@nestjs/common';
import { NestFactory, Reflector } from '@nestjs/core';
import type { Request, Response, NextFunction } from 'express';
import { map, tap } from 'rxjs';

type Utilisateur = { nom: string; roles: string[] };
type RequeteAuth = Request & { utilisateur?: Utilisateur };

const JETONS: Record<string, Utilisateur> = {
  'jeton-admin': { nom: 'Alice', roles: ['admin'] },
  'jeton-lecteur': { nom: 'Bob', roles: ['lecteur'] },
};

// ============ 1) MIDDLEWARE : comme Express, avant tout le reste ============
@Injectable()
class AuthMiddleware implements NestMiddleware {
  use(req: RequeteAuth, _res: Response, next: NextFunction) {
    const jeton = req.headers.authorization?.replace('Bearer ', '');
    if (jeton) req.utilisateur = JETONS[jeton]; // on identifie, mais on ne bloque pas
    next();
  }
}

// ============ 2) DÉCORATEUR personnalisé + GUARD : autorisation par rôle ============
const ROLES = 'roles';
const Roles = (...roles: string[]) => SetMetadata(ROLES, roles); // @Roles('admin')

@Injectable()
class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(contexte: ExecutionContext): boolean {
    // Lit les rôles exigés par @Roles(...) sur la méthode
    const exiges = this.reflector.get<string[]>(ROLES, contexte.getHandler());
    if (!exiges) return true; // route sans @Roles : publique
    const { utilisateur } = contexte.switchToHttp().getRequest<RequeteAuth>();
    if (!utilisateur) throw new UnauthorizedException('Connexion requise');
    if (!exiges.some((r) => utilisateur.roles.includes(r))) throw new ForbiddenException('Rôle insuffisant');
    return true;
  }
}

// Décorateur de paramètre : @UtilisateurCourant() u
const UtilisateurCourant = createParamDecorator((_data, ctx: ExecutionContext) => ctx.switchToHttp().getRequest<RequeteAuth>().utilisateur);

// ============ 3) INTERCEPTEUR : autour du handler (durée + enveloppe de réponse) ============
@Injectable()
class EnveloppeInterceptor implements NestInterceptor {
  intercept(contexte: ExecutionContext, suivant: CallHandler) {
    const debut = performance.now();
    const req = contexte.switchToHttp().getRequest<Request>();
    // suivant.handle() est un Observable (rxjs) : on transforme la valeur renvoyée
    return suivant.handle().pipe(
      map((donnees) => ({ donnees, dureeMs: Math.round(performance.now() - debut) })),
      tap(() => console.log(`${req.method} ${req.url} ✔`)),
    );
  }
}

// ============ 4) FILTRE D'EXCEPTIONS : format unique pour TOUTES les erreurs ============
@Catch()
class ToutesErreursFilter implements ExceptionFilter {
  catch(erreur: unknown, hote: ArgumentsHost) {
    const res = hote.switchToHttp().getResponse<Response>();
    const req = hote.switchToHttp().getRequest<Request>();
    const statut = erreur instanceof HttpException ? erreur.getStatus() : 500;
    if (statut === 500) console.error('💥', erreur);
    res.status(statut).json({
      erreur: statut === 500 ? 'Erreur interne' : (erreur as HttpException).message,
      chemin: req.url,
      date: new Date().toISOString(),
    });
  }
}

// ============ Contrôleur ============
@Controller('documents')
@UseGuards(RolesGuard) // pour toutes les routes du contrôleur
@UseInterceptors(EnveloppeInterceptor)
class DocumentsController {
  private documents = [
    { id: 1, titre: 'Rapport annuel' },
    { id: 2, titre: 'Budget' },
  ];

  @Get()
  lister() {
    return this.documents;
  }

  @Get('plantage')
  plantage(): never {
    throw new Error('détail interne');
  }

  @Delete(':id')
  @Roles('admin')
  supprimer(@Param('id') id: string, @UtilisateurCourant() u: Utilisateur) {
    this.documents = this.documents.filter((d) => d.id !== Number(id));
    return { supprime: Number(id), par: u.nom };
  }
}

@Module({ controllers: [DocumentsController] })
class AppModule {
  // Les middlewares se déclarent dans le module
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes('*');
  }
}

const app = await NestFactory.create(AppModule, { logger: ['error'] });
app.useGlobalFilters(new ToutesErreursFilter());
await app.listen(3000);
console.log('🚀 http://localhost:3000/documents');
