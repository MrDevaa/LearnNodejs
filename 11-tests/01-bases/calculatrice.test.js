// Lancer : node --test 11-tests/01-bases/

import { describe, it, test } from 'node:test';
import assert from 'node:assert/strict';
import { additionner, diviser, moyenne, estPremier } from './calculatrice.js';

// Style simple avec test()
test('additionner 2 + 3 = 5', () => {
  assert.equal(additionner(2, 3), 5);
});

// Style groupé avec describe/it (comme Jest ou Mocha)
describe('diviser', () => {
  it('divise deux nombres', () => {
    assert.equal(diviser(10, 4), 2.5);
  });

  it('lève une RangeError si on divise par zéro', () => {
    assert.throws(() => diviser(1, 0), RangeError);
    assert.throws(() => diviser(1, 0), { message: 'Division par zéro' });
  });
});

describe('moyenne', () => {
  it('calcule la moyenne', () => {
    assert.equal(moyenne([10, 20, 30]), 20);
  });

  it('refuse un tableau vide ou une valeur invalide', () => {
    assert.throws(() => moyenne([]), TypeError);
    assert.throws(() => moyenne('pas un tableau'), /tableau non vide/);
  });
});

describe('estPremier', () => {
  // Tests paramétrés : une boucle génère un test par cas
  const cas = [
    [0, false], [1, false], [2, true], [3, true], [4, false], [17, true], [21, false], [97, true],
  ];
  for (const [n, attendu] of cas) {
    it(`estPremier(${n}) === ${attendu}`, () => assert.equal(estPremier(n), attendu));
  }
});

describe('assertions utiles', () => {
  it('deepEqual compare le contenu, pas la référence', () => {
    assert.deepEqual({ a: 1, b: [1, 2] }, { a: 1, b: [1, 2] });
    assert.notEqual({ a: 1 }, { a: 1 }); // références différentes
  });

  it('match teste une expression régulière', () => {
    assert.match('node@v26', /^node@v\d+$/);
  });

  it.skip('test ignoré', () => {});
  it.todo('test à écrire plus tard');
});
