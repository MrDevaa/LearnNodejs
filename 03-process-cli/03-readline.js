// Lancer : node 03-process-cli/03-readline.js

import * as readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

const rl = readline.createInterface({ input, output });

try {
  const nom = await rl.question('Comment t\'appelles-tu ? ');
  const ageTexte = await rl.question('Quel âge as-tu ? ');
  const age = Number.parseInt(ageTexte, 10);

  if (Number.isNaN(age)) {
    console.log('Ce n\'est pas un nombre valide.');
  } else {
    console.log(`Enchanté ${nom.trim()} ! Dans 10 ans tu auras ${age + 10} ans.`);
  }

  // Petit quiz en boucle
  const bonneReponse = 'v8';
  let reponse;
  do {
    reponse = await rl.question('Quel moteur JavaScript utilise Node ? ');
  } while (reponse.trim().toLowerCase() !== bonneReponse);
  console.log('Bravo ! 🎉');
} finally {
  rl.close(); // toujours fermer, sinon le programme ne s'arrête pas
}
