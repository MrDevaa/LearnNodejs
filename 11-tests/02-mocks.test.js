// Lancer : node --test 11-tests/02-mocks.test.js

import { describe, it, mock, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';

// --- Code à tester ---
class ServiceInscription {
  constructor(depot, emailer) {
    this.depot = depot; // injection de dépendances => facile à mocker
    this.emailer = emailer;
  }

  async inscrire(email) {
    if (await this.depot.existe(email)) throw new Error('Déjà inscrit');
    const utilisateur = await this.depot.creer({ email, inscritLe: new Date() });
    await this.emailer.envoyer(email, 'Bienvenue !');
    return utilisateur;
  }
}

function rappelerDans(ms, callback) {
  setTimeout(() => callback('rappel !'), ms);
}

// --- Tests ---
describe('ServiceInscription (avec mocks)', () => {
  let depot;
  let emailer;
  let service;

  beforeEach(() => {
    depot = {
      existe: mock.fn(async () => false),
      creer: mock.fn(async (u) => ({ id: 1, ...u })),
    };
    emailer = { envoyer: mock.fn(async () => {}) };
    service = new ServiceInscription(depot, emailer);
  });

  it('crée l\'utilisateur et envoie un email', async () => {
    const u = await service.inscrire('ana@ex.com');

    assert.equal(u.id, 1);
    assert.equal(depot.creer.mock.callCount(), 1);
    assert.equal(emailer.envoyer.mock.callCount(), 1);
    assert.deepEqual(emailer.envoyer.mock.calls[0].arguments, ['ana@ex.com', 'Bienvenue !']);
  });

  it('refuse un email déjà inscrit et n\'envoie pas d\'email', async () => {
    depot.existe.mock.mockImplementation(async () => true);

    await assert.rejects(service.inscrire('ana@ex.com'), { message: 'Déjà inscrit' });
    assert.equal(emailer.envoyer.mock.callCount(), 0);
  });
});

describe('mock.method : espionner une méthode existante', () => {
  afterEach(() => mock.restoreAll());

  it('remplace Math.random', () => {
    mock.method(Math, 'random', () => 0.5);
    assert.equal(Math.random(), 0.5);
  });
});

describe('mock.timers : contrôler le temps', () => {
  it('avance le temps sans attendre', () => {
    mock.timers.enable({ apis: ['setTimeout'] });
    const callback = mock.fn();

    rappelerDans(10_000, callback);
    assert.equal(callback.mock.callCount(), 0);

    mock.timers.tick(10_000); // "avance" de 10 secondes instantanément
    assert.equal(callback.mock.callCount(), 1);
    assert.equal(callback.mock.calls[0].arguments[0], 'rappel !');

    mock.timers.reset();
  });

  it('fige la date', () => {
    mock.timers.enable({ apis: ['Date'], now: new Date('2030-01-01T00:00:00Z') });
    assert.equal(new Date().getUTCFullYear(), 2030);
    mock.timers.reset();
  });
});
