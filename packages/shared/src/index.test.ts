import { describe, expect, it } from 'vitest';
import { createHealthResponse, formatGreeting } from './index.js';

describe('createHealthResponse', () => {
  it('builds an ok response for a service', () => {
    const response = createHealthResponse('api');

    expect(response.status).toBe('ok');
    expect(response.service).toBe('api');
    expect(Number.isNaN(Date.parse(response.timestamp))).toBe(false);
  });
});

describe('formatGreeting', () => {
  it('greets by name', () => {
    expect(formatGreeting('Sam')).toBe('Hello, Sam!');
  });
});
