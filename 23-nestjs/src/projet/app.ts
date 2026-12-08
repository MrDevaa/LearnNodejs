// Crée et configure l'application (sans écouter de port) : partagé par main.ts et les tests.

import 'reflect-metadata';
import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

export async function creerApplication({ logs = true } = {}): Promise<INestApplication> {
  const app = await NestFactory.create(AppModule, { logger: logs ? ['log', 'warn', 'error'] : false });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.enableCors();
  app.enableShutdownHooks();
  return app;
}
