// Lancer : node 21-express/05-validation-zod.js
// Tester :
//   curl -X POST http://localhost:3000/inscription -H "Content-Type: application/json" -d "{\"email\":\"ana@ex.com\",\"age\":25,\"motDePasse\":\"Secret123\"}"
//   curl -X POST http://localhost:3000/inscription -H "Content-Type: application/json" -d "{\"email\":\"pas-un-email\",\"age\":12}"
//   curl "http://localhost:3000/recherche?page=2&taille=5&tri=prix"
//
// Zod : on DÉCRIT la forme attendue des données, Zod vérifie et convertit.
// Remplace le validateur maison du module 19.

import express from 'express';
import { z } from 'zod';

const app = express();
app.use(express.json());

// --- Les schémas ---
const schemaInscription = z.object({
  email: z.email('Email invalide'),
  age: z.number({ error: 'Âge obligatoire (nombre)' }).int().min(18, 'Il faut être majeur'),
  motDePasse: z
    .string({ error: 'Mot de passe obligatoire' }) // message si absent ou pas une chaîne
    .min(8, 'Au moins 8 caractères')
    .regex(/[A-Z]/, 'Au moins une majuscule')
    .regex(/\d/, 'Au moins un chiffre'),
  newsletter: z.boolean().default(false), // valeur par défaut si absent
});

// z.coerce : convertit les chaînes de la query string en nombres
const schemaRecherche = z.object({
  page: z.coerce.number().int().min(1).default(1),
  taille: z.coerce.number().int().min(1).max(100).default(20),
  tri: z.enum(['prix', 'nom', 'date']).default('date'),
});

// Le type peut aussi être déduit pour TypeScript : type Inscription = z.infer<typeof schemaInscription>

// --- Un middleware de validation réutilisable ---
function valider(schema, source = 'body') {
  return (req, res, next) => {
    const resultat = schema.safeParse(req[source]);
    if (!resultat.success) {
      return res.status(400).json({
        erreur: 'Données invalides',
        details: resultat.error.issues.map((i) => ({ champ: i.path.join('.'), message: i.message })),
      });
    }
    req.valide = resultat.data; // données nettoyées, converties, avec valeurs par défaut
    next();
  };
}

app.post('/inscription', valider(schemaInscription), (req, res) => {
  const { motDePasse, ...utilisateur } = req.valide; // on ne renvoie jamais le mot de passe
  res.status(201).json(utilisateur);
});

app.get('/recherche', valider(schemaRecherche, 'query'), (req, res) => {
  res.json({ parametres: req.valide });
});

// Zod fonctionne aussi hors d'Express
const ok = schemaRecherche.parse({ page: '3' });
console.log('parse direct :', ok);

app.listen(3000, () => console.log('🚀 http://localhost:3000'));
