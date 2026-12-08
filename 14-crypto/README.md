# 14 – Cryptographie et sécurité

Le module `node:crypto` fournit tout le nécessaire : hachage, aléatoire sécurisé,
chiffrement, signatures.

## Les notions à ne pas confondre

| Notion | Réversible ? | Usage | Fonction Node |
|--------|--------------|-------|---------------|
| **Hachage** | ❌ Non | Empreinte d'un fichier, intégrité | `createHash('sha256')`, `crypto.hash()` |
| **HMAC** | ❌ Non | Signer un message avec une clé secrète (webhooks, JWT) | `createHmac` |
| **Hachage de mot de passe** | ❌ Non (et **lent** exprès) | Stocker les mots de passe | `scrypt` |
| **Chiffrement symétrique** | ✅ Oui, avec la clé | Chiffrer des données | `createCipheriv('aes-256-gcm')` |
| **Chiffrement asymétrique** | ✅ Oui, clé privée | Signatures, échange de clés | `generateKeyPair`, `sign`, `verify` |

## Les règles d'or

1. **Jamais** stocker un mot de passe en clair, ni avec un simple SHA-256 : utilise
   `scrypt` (natif) avec un **sel** aléatoire par utilisateur.
2. **Jamais** `Math.random()` pour la sécurité : utilise `crypto.randomBytes`,
   `crypto.randomUUID()`, `crypto.randomInt`.
3. Comparer des secrets avec `timingSafeEqual` (évite les attaques temporelles).
4. Pour chiffrer : **AES-256-GCM** (chiffre + vérifie l'intégrité), avec un IV unique
   à chaque chiffrement.
5. Les secrets vont dans des **variables d'environnement**, jamais dans le code.

## Le modèle de permissions de Node

Node peut restreindre ce qu'un script a le droit de faire (stable depuis Node 23.5) :

```bash
node --permission --allow-fs-read=./data app.js   # lecture limitée à ./data, pas d'écriture, pas de child_process
```


## Les fichiers de ce module

| Fichier | Contenu |
|---------|---------|
| [01-hash-hmac.js](01-hash-hmac.js) | SHA-256, empreinte de fichier, HMAC |
| [02-mots-de-passe.js](02-mots-de-passe.js) | Hacher et vérifier un mot de passe avec `scrypt` |
| [03-chiffrement-aes.js](03-chiffrement-aes.js) | Chiffrer / déchiffrer avec AES-256-GCM |
| [04-aleatoire-signatures.js](04-aleatoire-signatures.js) | Aléatoire sécurisé, signatures RSA/Ed25519, mini-JWT |
| [05-permissions.js](05-permissions.js) | Le modèle de permissions `--permission` |
| [projet/coffre-fort.js](projet/coffre-fort.js) | **Projet** : coffre-fort de mots de passe chiffré par un mot de passe maître |

## Exercices

1. Écris un script qui vérifie l'intégrité d'un fichier téléchargé avec son SHA-256.
2. Ajoute au coffre-fort une commande `generer` qui crée un mot de passe aléatoire fort.
