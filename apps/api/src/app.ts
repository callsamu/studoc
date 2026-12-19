import Fastify from 'fastify';
import { createHealthResponse, formatGreeting } from '@repo/shared';

export function buildApp(options: { logger?: boolean } = {}) {
  const app = Fastify({ logger: options.logger ?? true });

  app.get('/health', async () => createHealthResponse('api'));

  app.get<{ Querystring: { name?: string } }>('/', async (request) => ({
    message: formatGreeting(request.query.name ?? 'world'),
  }));

  return app;
}
