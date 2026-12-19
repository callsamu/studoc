import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';

const health = {
  status: 'ok',
  service: 'api',
  timestamp: '2026-12-19T00:00:00.000Z',
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('App', () => {
  it('shows the API health response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => health,
      })),
    );

    render(<App />);

    expect(await screen.findByText('ok')).toBeTruthy();
    expect(screen.getByText(/2026-12-19T00:00:00\.000Z/)).toBeTruthy();
  });

  it('shows an error when the API is unreachable', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('network down');
      }),
    );

    render(<App />);

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('network down');
  });
});
