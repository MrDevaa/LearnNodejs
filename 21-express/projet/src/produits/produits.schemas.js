// Schémas Zod : la forme des données acceptées par l'API

import { z } from 'zod';

export const CATEGORIES = ['informatique', 'maison', 'livres', 'sport'];

// Les champs, SANS valeurs par défaut
const champs = z.object({
  nom: z.string({ error: 'Nom obligatoire' }).trim().min(2, 'Au moins 2 caractères').max(100),
  prix: z.number({ error: 'Prix obligatoire (nombre)' }).positive('Le prix doit être positif'),
  categorie: z.enum(CATEGORIES, { error: `Catégorie parmi : ${CATEGORIES.join(', ')}` }),
  stock: z.number().int().min(0),
  description: z.string().max(1000),
});

// Création : stock et description facultatifs, avec une valeur par défaut
export const schemaProduit = champs.extend({
  stock: champs.shape.stock.default(0),
  description: champs.shape.description.default(''),
});

// Modification partielle (PATCH) : tous les champs optionnels.
// ⚠ On part de "champs" (sans défauts) : sinon un PATCH { prix } remettrait stock à 0.
export const schemaModification = champs.partial().refine((d) => Object.keys(d).length > 0, {
  message: 'Aucun champ à modifier',
});

export const schemaId = z.object({
  id: z.coerce.number().int().positive('Id invalide'),
});

export const schemaFiltres = z.object({
  categorie: z.enum(CATEGORIES).optional(),
  q: z.string().trim().max(50).optional(),
  prixMax: z.coerce.number().positive().optional(),
  enStock: z.enum(['true', 'false']).transform((v) => v === 'true').optional(),
  tri: z.enum(['nom', 'prix', 'stock']).default('nom'),
  ordre: z.enum(['asc', 'desc']).default('asc'),
  page: z.coerce.number().int().min(1).default(1),
  taille: z.coerce.number().int().min(1).max(50).default(10),
});
