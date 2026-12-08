import { describe, it, beforeEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { Banque } from './banque.js';
import { Compte } from './compte.js';
import { CompteCourant, CompteEpargne, CompteJeune } from './comptes.js';
import {
  SoldeInsuffisantException,
  CompteIntrouvableException,
  OperationInvalideException,
  ErreurBancaire,
} from './exceptions.js';

describe('Compte (abstrait)', () => {
  it('ne peut pas être instancié', () => {
    assert.throws(() => new Compte('Ana'), /abstraite/);
  });

  it('refuse un titulaire vide', () => {
    assert.throws(() => new CompteCourant('  '), OperationInvalideException);
  });

  it('les exceptions héritent de ErreurBancaire', () => {
    const c = new CompteJeune('Léa');
    assert.throws(() => c.retirer(10), (err) => err instanceof SoldeInsuffisantException && err instanceof ErreurBancaire);
  });
});

describe('CompteCourant', () => {
  it('autorise le découvert jusqu\'à la limite', () => {
    const c = new CompteCourant('Ana', 100).deposer(50);
    c.retirer(150);
    assert.equal(c.solde, -100);
    assert.throws(() => c.retirer(1), SoldeInsuffisantException);
  });

  it('facture 1 € à partir du 4e retrait', () => {
    const c = new CompteCourant('Ana').deposer(100);
    for (let i = 0; i < 4; i++) c.retirer(10);
    assert.equal(c.solde, 59);
    assert.equal(c.transactions.filter((t) => t.type === 'FRAIS').length, 1);
  });
});

describe('CompteEpargne', () => {
  it('verse les intérêts mensuels', () => {
    const c = new CompteEpargne('Ana', 0.12).deposer(1000);
    assert.equal(c.appliquerInterets(), 10);
    assert.equal(c.solde, 1010);
  });

  it('limite un retrait à 50 % du solde', () => {
    const c = new CompteEpargne('Ana').deposer(1000);
    assert.doesNotThrow(() => c.retirer(500));
    assert.throws(() => c.retirer(400), OperationInvalideException);
  });
});

describe('Banque', () => {
  let banque;
  let a;
  let b;

  beforeEach(() => {
    banque = new Banque('Test');
    a = banque.ouvrirCompte('courant', 'Ana', 0);
    b = banque.ouvrirCompte('courant', 'Bob', 0);
    banque.deposer(a.numero, 100);
  });

  it('crée le bon type de compte (factory)', () => {
    assert.ok(banque.ouvrirCompte('epargne', 'X') instanceof CompteEpargne);
    assert.throws(() => banque.ouvrirCompte('inconnu', 'X'), OperationInvalideException);
  });

  it('réalise un virement', () => {
    banque.virement(a.numero, b.numero, 40);
    assert.equal(a.solde, 60);
    assert.equal(b.solde, 40);
  });

  it('ne débite rien si le compte cible n\'existe pas', () => {
    assert.throws(() => banque.virement(a.numero, 'FR76-000000', 40), CompteIntrouvableException);
    assert.equal(a.solde, 100);
  });

  it('ne débite rien si le solde est insuffisant', () => {
    assert.throws(() => banque.virement(a.numero, b.numero, 500), SoldeInsuffisantException);
    assert.equal(a.solde, 100);
    assert.equal(b.solde, 0);
  });

  it('émet un événement à chaque virement', () => {
    const ecouteur = mock.fn();
    banque.on('virement', ecouteur);
    banque.virement(a.numero, b.numero, 10);
    assert.equal(ecouteur.mock.callCount(), 1);
    assert.equal(ecouteur.mock.calls[0].arguments[0].montant, 10);
  });

  it('calcule l\'encours total et est itérable', () => {
    assert.equal(banque.encoursTotal, 100);
    assert.equal([...banque].length, 2);
  });
});
