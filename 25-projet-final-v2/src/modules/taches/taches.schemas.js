// JSON Schemas des tâches : remplacent core/validation.js du module 19.

import { PRIORITES, STATUTS } from '../../db/schema.js';

export const tacheSchema = {
  $id: 'Tache',
  type: 'object',
  properties: {
    id: { type: 'integer' },
    titre: { type: 'string' },
    description: { type: 'string' },
    statut: { type: 'string', enum: STATUTS },
    priorite: { type: 'string', enum: PRIORITES },
    echeance: { type: ['string', 'null'] },
    enRetard: { type: 'boolean' },
    creeLe: { type: 'string' },
    modifieLe: { type: 'string' },
  },
};

const champs = {
  titre: { type: 'string', minLength: 1, maxLength: 200, pattern: '\\S' }, // pas uniquement des espaces
  description: { type: 'string', maxLength: 2000 },
  priorite: { type: 'string', enum: PRIORITES },
  echeance: { type: ['string', 'null'], format: 'date-time' },
};

const idParams = { type: 'object', required: ['id'], properties: { id: { type: 'integer', minimum: 1 } } };
const securite = [{ bearer: [] }];
const tags = ['tâches'];

export const lister = {
  tags,
  security: securite,
  summary: 'Lister mes tâches (filtres, tri, pagination)',
  querystring: {
    type: 'object',
    additionalProperties: false,
    properties: {
      statut: { type: 'string', enum: STATUTS },
      priorite: { type: 'string', enum: PRIORITES },
      q: { type: 'string', maxLength: 100 },
      tri: { type: 'string', enum: ['creeLe', 'echeance', 'titre', 'priorite'], default: 'creeLe' },
      ordre: { type: 'string', enum: ['asc', 'desc'], default: 'desc' },
      page: { type: 'integer', minimum: 1, default: 1 },
      taille: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
    },
  },
  response: {
    200: {
      type: 'object',
      properties: {
        elements: { type: 'array', items: { $ref: 'Tache#' } },
        total: { type: 'integer' },
        page: { type: 'integer' },
        pages: { type: 'integer' },
      },
    },
  },
};

export const obtenir = { tags, security: securite, summary: 'Une tâche', params: idParams, response: { 200: { $ref: 'Tache#' } } };

export const creer = {
  tags,
  security: securite,
  summary: 'Créer une tâche',
  body: { type: 'object', required: ['titre'], additionalProperties: false, properties: champs },
  response: { 201: { $ref: 'Tache#' } },
};

export const modifier = {
  tags,
  security: securite,
  summary: 'Modifier partiellement une tâche',
  params: idParams,
  body: { type: 'object', minProperties: 1, additionalProperties: false, properties: champs },
  response: { 200: { $ref: 'Tache#' } },
};

export const changerStatut = {
  tags,
  security: securite,
  summary: 'Changer le statut (demarrer, terminer, rouvrir)',
  params: {
    type: 'object',
    required: ['id', 'action'],
    properties: { id: { type: 'integer', minimum: 1 }, action: { type: 'string', enum: ['demarrer', 'terminer', 'rouvrir'] } },
  },
  response: { 200: { $ref: 'Tache#' } },
};

export const supprimer = { tags, security: securite, summary: 'Supprimer une tâche', params: idParams };

export const statistiques = {
  tags,
  security: securite,
  summary: 'Mes statistiques',
  response: {
    200: {
      type: 'object',
      properties: {
        total: { type: 'integer' },
        parStatut: {
          type: 'object',
          properties: { A_FAIRE: { type: 'integer' }, EN_COURS: { type: 'integer' }, TERMINEE: { type: 'integer' } },
        },
        enRetard: { type: 'integer' },
        tauxCompletion: { type: 'integer' },
      },
    },
  },
};
