import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { saluer } from '../src/index.js';
import { encadrer } from '../src/formats.js';

describe('bonjour-cli', () => {
  it('salue dans plusieurs langues', () => {
    assert.equal(saluer('Ana'), 'Bonjour Ana !');
    assert.equal(saluer('Ana', 'es'), 'Hola Ana !');
  });

  it('refuse un nom vide ou une langue inconnue', () => {
    assert.throws(() => saluer('  '), TypeError);
    assert.throws(() => saluer('Ana', 'xx'), RangeError);
  });

  it('encadre un texte', () => {
    assert.equal(encadrer('Hi').split('\n').length, 3);
  });
});
