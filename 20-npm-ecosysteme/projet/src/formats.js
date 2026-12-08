// Sous-module exporté via "exports": { "./formats": ... }
// Utilisable par d'autres projets : import { encadrer } from 'bonjour-cli/formats';

export function encadrer(texte) {
  const ligne = '─'.repeat(texte.length + 2);
  return `╭${ligne}╮\n│ ${texte} │\n╰${ligne}╯`;
}

export function majuscules(texte) {
  return texte.toUpperCase();
}
