// Plugin partagé : connexion Drizzle + migrations, disponible partout via fastify.db.
// Ferme la connexion à l'arrêt de l'application (hook onClose).

import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import fp from 'fastify-plugin';
import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { migrate } from 'drizzle-orm/libsql/migrator';
import * as schema from '../db/schema.js';

export default fp(
  async (fastify, { url }) => {
    if (url.startsWith('file:')) mkdirSync(dirname(url.slice(5)), { recursive: true });

    const client = createClient({ url });
    const db = drizzle(client, { schema });
    await db.run('PRAGMA foreign_keys = ON');
    await migrate(db, { migrationsFolder: join(import.meta.dirname, '..', '..', 'drizzle') });
    fastify.log.info({ url }, 'base de données prête');

    fastify.decorate('db', db);
    fastify.addHook('onClose', async () => client.close());
  },
  { name: 'db' },
);
