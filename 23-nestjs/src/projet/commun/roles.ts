// Authentification simplifiée par clé API + autorisation par rôle.
// @Roles('bibliothecaire') sur une route => seuls les bibliothécaires y ont accès.

import { type CanActivate, type ExecutionContext, ForbiddenException, Injectable, SetMetadata, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';

export type Role = 'bibliothecaire' | 'lecteur';

export const CLES_API: Record<string, Role> = {
  'cle-biblio': 'bibliothecaire',
  'cle-lecteur': 'lecteur',
};

const ROLES = 'roles';
export const Roles = (...roles: Role[]) => SetMetadata(ROLES, roles);

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(contexte: ExecutionContext): boolean {
    // getAllAndOverride : @Roles sur la méthode, sinon sur la classe
    const exiges = this.reflector.getAllAndOverride<Role[] | undefined>(ROLES, [contexte.getHandler(), contexte.getClass()]);
    if (!exiges?.length) return true;

    const cle = contexte.switchToHttp().getRequest<Request>().header('x-api-key');
    const role = cle ? CLES_API[cle] : undefined;
    if (!role) throw new UnauthorizedException('Clé API manquante ou invalide (en-tête x-api-key)');
    if (!exiges.includes(role)) throw new ForbiddenException(`Réservé au rôle : ${exiges.join(', ')}`);
    return true;
  }
}
