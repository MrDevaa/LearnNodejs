// Lancer : node 20-npm-ecosysteme/01-semver.js
// Une mini-implémentation de SemVer pour comprendre ce que signifient ^ et ~
// (npm utilise le paquet "semver", bien plus complet).

function parser(version) {
  const [majeur, mineur, correctif] = version.split('.').map(Number);
  return { majeur, mineur, correctif };
}

function comparer(a, b) {
  const va = parser(a);
  const vb = parser(b);
  return va.majeur - vb.majeur || va.mineur - vb.mineur || va.correctif - vb.correctif;
}

/** Vérifie si une version satisfait une plage : "5.3.0", "^5.3.0" ou "~5.3.0" */
function satisfait(version, plage) {
  const v = parser(version);
  if (plage.startsWith('^')) {
    const min = plage.slice(1);
    return comparer(version, min) >= 0 && v.majeur === parser(min).majeur;
  }
  if (plage.startsWith('~')) {
    const min = plage.slice(1);
    const p = parser(min);
    return comparer(version, min) >= 0 && v.majeur === p.majeur && v.mineur === p.mineur;
  }
  return comparer(version, plage) === 0;
}

const versionsPubliees = ['5.2.9', '5.3.0', '5.3.1', '5.4.0', '5.10.2', '6.0.0'];

for (const plage of ['^5.3.0', '~5.3.0', '5.3.0']) {
  const ok = versionsPubliees.filter((v) => satisfait(v, plage));
  const max = ok.toSorted(comparer).at(-1);
  console.log(`${plage.padEnd(8)} accepte : ${ok.join(', ').padEnd(30)} -> npm installera ${max}`);
}

// ⚠ Comparer des versions comme des chaînes donne des résultats faux :
console.log('\n"5.10.2" > "5.4.0" en texte ?', '5.10.2' > '5.4.0', '(faux !)');
console.log('comparer("5.10.2", "5.4.0") > 0 ?', comparer('5.10.2', '5.4.0') > 0, '(correct)');

// La version de Node elle-même suit SemVer
console.log('\nNode', process.version, '->', parser(process.version.slice(1)));
