// PROJET 01 : Carte de visite dans le terminal
// Lancer : node 01-introduction/projet/carte-visite.js
//
// Notions : console, template literals, util.styleText (couleurs natives, Node 20.12+)

import { styleText } from 'node:util';

const moi = {
  nom: 'Ton Nom',
  metier: 'Développeur Node.js',
  github: 'https://github.com/ton-pseudo',
  email: 'toi@exemple.com',
  competences: ['JavaScript', 'Node.js', 'TypeScript', 'SQL'],
};

const largeur = 46;
const ligne = (texte = '') => {
  // On retire les codes couleur pour calculer la vraie longueur visible
  const visible = texte.replace(/\x1b\[[0-9;]*m/g, '');
  return `│ ${texte}${' '.repeat(Math.max(0, largeur - visible.length))} │`;
};

const carte = [
  `╭${'─'.repeat(largeur + 2)}╮`,
  ligne(styleText(['bold', 'cyan'], moi.nom)),
  ligne(styleText('italic', moi.metier)),
  ligne(),
  ligne(`${styleText('green', 'GitHub :')} ${moi.github}`),
  ligne(`${styleText('green', 'Email  :')} ${moi.email}`),
  ligne(),
  ligne(`${styleText('yellow', 'Compétences :')} ${moi.competences.join(', ')}`),
  `╰${'─'.repeat(largeur + 2)}╯`,
].join('\n');

console.log(carte);
