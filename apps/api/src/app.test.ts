import { afterAll, describe, expect, it } from 'vitest';
import type { HealthResponse } from '@repo/shared';
import { buildApp } from './app.js';

describe('api app', () => {
  const app = buildApp({ logger: false });

  afterAll(async () => {
    await app.close();
  });

  it('reports health', async () => {
    const response = await app.inject({ method: 'GET', url: '/health' });

    expect(response.statusCode).toBe(200);
    const body = response.json() as HealthResponse;
    expect(body.status).toBe('ok');
    expect(body.service).toBe('api');
  });

  it('greets the world by default', async () => {
    const response = await app.inject({ method: 'GET', url: '/' });

    expect(response.json()).toEqual({ message: 'Hello, world!' });
  });

  it('greets by name', async () => {
    const response = await app.inject({ method: 'GET', url: '/?name=Sam' });

    expect(response.json()).toEqual({ message: 'Hello, Sam!' });
  });
});
