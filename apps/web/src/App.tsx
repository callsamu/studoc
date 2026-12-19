import { useCallback, useEffect, useState } from 'react';
import { formatGreeting } from '@repo/shared';
import type { HealthResponse } from '@repo/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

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
    <main className="mx-auto flex min-h-svh w-full max-w-2xl flex-col items-start gap-4 p-6">
      <h1 className="text-3xl font-bold tracking-tight">
        {formatGreeting('world')}
      </h1>
      <p className="text-muted-foreground">
        React frontend served by Vite with shadcn/ui and Tailwind CSS, talking
        to the Fastify API through the{' '}
        <code className="rounded bg-muted px-1 py-0.5 font-mono text-sm">
          /api
        </code>{' '}
        proxy. Types and helpers come from the shared workspace packages.
      </p>
      {health ? (
        <p className="flex items-center gap-2 text-sm">
          API status:
          <Badge>{health.status}</Badge>
          <span className="text-muted-foreground">
            {health.service} · {health.timestamp}
          </span>
        </p>
      ) : error ? (
        <p role="alert" className="flex items-center gap-2 text-sm">
          <Badge variant="destructive">API unavailable</Badge>
          <span className="text-destructive">{error}</span>
        </p>
      ) : (
        <Badge variant="outline">Checking API…</Badge>
      )}
      <Button onClick={() => void loadHealth()}>Refresh</Button>
    </main>
  );
}
