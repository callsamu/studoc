import { useCallback, useEffect, useState } from 'react';
import { formatGreeting } from '@repo/shared';
import type { HealthResponse } from '@repo/shared';
import { Button } from '@repo/ui';

export default function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadHealth = useCallback(async () => {
    try {
      const response = await fetch('/api/health');
      if (!response.ok) {
        throw new Error(`Request failed (${response.status})`);
      }
      setHealth((await response.json()) as HealthResponse);
      setError(null);
    } catch (err) {
      setHealth(null);
      setError(err instanceof Error ? err.message : 'Unknown error');
    }
  }, []);

  useEffect(() => {
    void loadHealth();
  }, [loadHealth]);

  return (
    <main>
      <h1>{formatGreeting('world')}</h1>
      <p>
        React frontend served by Vite, talking to the Fastify API through the{' '}
        <code>/api</code> proxy. Types, helpers, and UI components come from the
        shared workspace packages.
      </p>
      {health ? (
        <p>
          API status: <strong>{health.status}</strong> ({health.service},{' '}
          {health.timestamp})
        </p>
      ) : error ? (
        <p role="alert">API unavailable: {error}</p>
      ) : (
        <p>Checking API…</p>
      )}
      <Button onClick={() => void loadHealth()}>Refresh</Button>
    </main>
  );
}
