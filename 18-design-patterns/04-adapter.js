// Lancer : node 18-design-patterns/04-adapter.js
// ADAPTER : faire collaborer des classes aux interfaces incompatibles.
// Cas réel : deux prestataires de paiement avec des API différentes,
// mais notre code veut UNE seule interface : payer(montantEuros) -> { ok, reference }

// --- Deux SDK externes (on ne peut pas les modifier) ---
class StripeSdk {
  // montant en CENTIMES, renvoie une Promise
  async createCharge({ amount, currency }) {
    return { id: `ch_${Date.now()}`, status: 'succeeded', amount, currency };
  }
}

class VieuxPaypalSdk {
  // API à callback, montant en euros sous forme de chaîne
  executerPaiement(montantTexte, callback) {
    setTimeout(() => callback(null, { transactionId: `PP-${Math.floor(Math.random() * 1e6)}`, etat: 'COMPLETE' }), 10);
  }
}

// --- Notre interface cible : { async payer(montant) -> { ok, reference, fournisseur } } ---
class StripeAdapter {
  #sdk;
  constructor(sdk) { this.#sdk = sdk; }
  async payer(montant) {
    const charge = await this.#sdk.createCharge({ amount: Math.round(montant * 100), currency: 'eur' });
    return { ok: charge.status === 'succeeded', reference: charge.id, fournisseur: 'Stripe' };
  }
}

class PaypalAdapter {
  #sdk;
  constructor(sdk) { this.#sdk = sdk; }
  payer(montant) {
    // On adapte une API à callback en Promise
    return new Promise((resolve, reject) => {
      this.#sdk.executerPaiement(montant.toFixed(2), (err, res) => {
        if (err) return reject(err);
        resolve({ ok: res.etat === 'COMPLETE', reference: res.transactionId, fournisseur: 'PayPal' });
      });
    });
  }
}

// --- Le code métier ne connaît QUE l'interface commune ---
async function encaisser(passerelle, montant) {
  const { ok, reference, fournisseur } = await passerelle.payer(montant);
  console.log(`${ok ? '✅' : '❌'} ${montant} € via ${fournisseur} (réf. ${reference})`);
}

await encaisser(new StripeAdapter(new StripeSdk()), 49.9);
await encaisser(new PaypalAdapter(new VieuxPaypalSdk()), 19.99);

// Node lui-même fournit un adapter célèbre : util.promisify (callback -> Promise)
