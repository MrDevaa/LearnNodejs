// JSON Schemas : validation des entrées, filtrage des sorties ET documentation Swagger.

export const evenementSchema = {
  $id: 'Evenement',
  type: 'object',
  properties: {
    id: { type: 'integer' },
    titre: { type: 'string' },
    lieu: { type: 'string' },
    date: { type: 'string', format: 'date-time' },
    places: { type: 'integer' },
    placesRestantes: { type: 'integer' },
    complet: { type: 'boolean' },
  },
};

export const erreurSchema = {
  $id: 'Erreur',
  type: 'object',
  properties: { erreur: { type: 'string' } },
};
const erreur = { $ref: 'Erreur#' };
const idParams = { type: 'object', required: ['id'], properties: { id: { type: 'integer', minimum: 1 } } };

export const lister = {
  tags: ['événements'],
  summary: 'Lister les événements à venir',
  querystring: {
    type: 'object',
    properties: {
      lieu: { type: 'string' },
      disponibles: { type: 'boolean', description: 'Seulement ceux avec des places' },
    },
  },
  response: { 200: { type: 'array', items: { $ref: 'Evenement#' } } },
};

export const obtenir = {
  tags: ['événements'],
  summary: 'Détail d’un événement',
  params: idParams,
  response: { 200: { $ref: 'Evenement#' }, 404: erreur },
};

export const creer = {
  tags: ['événements'],
  summary: 'Créer un événement (organisateur)',
  security: [{ cleApi: [] }],
  body: {
    type: 'object',
    required: ['titre', 'lieu', 'date', 'places'],
    additionalProperties: false,
    properties: {
      titre: { type: 'string', minLength: 3, maxLength: 120 },
      lieu: { type: 'string', minLength: 2 },
      date: { type: 'string', format: 'date-time' },
      places: { type: 'integer', minimum: 1, maximum: 10000 },
    },
  },
  response: { 201: { $ref: 'Evenement#' }, 400: erreur, 401: erreur },
};

export const inscrire = {
  tags: ['inscriptions'],
  summary: 'S’inscrire à un événement',
  params: idParams,
  body: {
    type: 'object',
    required: ['nom', 'email'],
    properties: {
      nom: { type: 'string', minLength: 2 },
      email: { type: 'string', format: 'email' },
    },
  },
  response: {
    201: {
      type: 'object',
      properties: { evenementId: { type: 'integer' }, nom: { type: 'string' }, email: { type: 'string' }, inscritLe: { type: 'string' } },
    },
    404: erreur,
    409: erreur,
  },
};

export const desinscrire = {
  tags: ['inscriptions'],
  summary: 'Annuler une inscription',
  params: { ...idParams, required: ['id', 'email'], properties: { ...idParams.properties, email: { type: 'string' } } },
  response: { 204: { type: 'null' }, 404: erreur },
};

export const participants = {
  tags: ['inscriptions'],
  summary: 'Liste des participants (organisateur)',
  security: [{ cleApi: [] }],
  params: idParams,
  response: {
    200: {
      type: 'object',
      properties: {
        evenement: { type: 'string' },
        total: { type: 'integer' },
        participants: { type: 'array', items: { type: 'object', properties: { nom: { type: 'string' }, email: { type: 'string' } } } },
      },
    },
  },
};
