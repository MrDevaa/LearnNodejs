// COMPOSITION ROOT : c'est ici, et seulement ici, que les objets sont créés et reliés
// entre eux (injection de dépendances manuelle). Des frameworks comme NestJS le font
// automatiquement. Le fait de tout recevoir en paramètre rend l'application testable :
// les tests passent une base ':memory:' et un logger silencieux.

import { Routeur, ok } from './core/routeur.js';
import { Logger, journalRequetes } from './core/logger.js';
import { ServiceJeton } from './core/securite.js';
import { UtilisateurRepository } from './modules/utilisateurs/utilisateur-repository.js';
import { AuthService } from './modules/utilisateurs/auth-service.js';
import { AuthController, exigerAuthentification } from './modules/utilisateurs/auth-controller.js';
import { TacheRepository } from './modules/taches/tache-repository.js';
import { TacheService } from './modules/taches/tache-service.js';
import { TacheController } from './modules/taches/tache-controller.js';

export function creerApplication({ db, config, logger = new Logger(config.logNiveau) }) {
  // --- Couche Repository (accès aux données) ---
  const utilisateurRepository = new UtilisateurRepository(db);
  const tacheRepository = new TacheRepository(db);

  // --- Couche Service (logique métier) ---
  const serviceJeton = new ServiceJeton(config.jwtSecret, config.jwtDureeSecondes);
  const authService = new AuthService({ utilisateurRepository, serviceJeton });
  const tacheService = new TacheService({ tacheRepository });

  // --- Couche Controller (HTTP) ---
  const routeur = new Routeur({ logger });
  routeur.utiliser(journalRequetes(logger));
  routeur.get('/api/sante', () => ok({ statut: 'ok', node: process.version, uptime: Math.round(process.uptime()) }));

  const authentifie = exigerAuthentification(authService);
  new AuthController({ authService }).enregistrerRoutes(routeur, authentifie);
  new TacheController({ tacheService }).enregistrerRoutes(routeur, authentifie);

  return { gestionnaire: routeur.gestionnaire() };
}
