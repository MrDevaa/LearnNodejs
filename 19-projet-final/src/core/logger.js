// Un logger minimal avec niveaux.

import { styleText } from 'node:util';

export class Logger {
  static NIVEAUX = Object.freeze({ debug: 0, info: 1, warn: 2, error: 3, silence: 4 });
  #seuil;

  constructor(niveau = 'info') {
    this.#seuil = Logger.NIVEAUX[niveau] ?? Logger.NIVEAUX.info;
  }

  #ecrire(niveau, couleur, args) {
    if (Logger.NIVEAUX[niveau] < this.#seuil) return;
    const heure = new Date().toISOString().slice(11, 23);
    const prefixe = styleText(couleur, `${heure} ${niveau.toUpperCase().padEnd(5)}`);
    (niveau === 'error' ? console.error : console.log)(prefixe, ...args);
  }

  debug(...args) { this.#ecrire('debug', 'gray', args); }
  info(...args) { this.#ecrire('info', 'cyan', args); }
  warn(...args) { this.#ecrire('warn', 'yellow', args); }
  error(...args) { this.#ecrire('error', 'red', args); }
}

/** Middleware qui journalise chaque requête avec sa durée */
export function journalRequetes(logger) {
  return (req, res) => {
    const debut = performance.now();
    res.on('finish', () => {
      const duree = (performance.now() - debut).toFixed(1);
      logger.info(`${req.method} ${req.url} -> ${res.statusCode} (${duree} ms)`);
    });
  };
}
