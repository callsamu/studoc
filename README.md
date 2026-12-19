# React + Fastify Monorepo

TypeScript monorepo managed with pnpm workspaces: deployable programs live in
`apps/`, internal libraries in `packages/`.

```
apps/
  web/             React + Vite frontend (@repo/web, port 5173)
  api/             Fastify backend (@repo/api, port 3001)
packages/
  shared/          Shared types & helpers (@repo/shared)
  ui/              Shared React components (@repo/ui)
tsconfig.base.json Shared TypeScript compiler options
```

`@repo/web` uses `@repo/shared` (greeting + `HealthResponse` type) and
`@repo/ui` (`Button`); `@repo/api` uses `@repo/shared`. In dev, Vite proxies
`/api/*` to the Fastify server on port 3001.

## Requirements

Node >= 20 and pnpm (the version is pinned via `packageManager` in
`package.json`; `corepack enable` will provision it automatically).

## Commands

```sh
pnpm install       # install all workspaces
pnpm dev           # build libs, then run api + web together
pnpm build         # build libs first, then both apps
pnpm typecheck     # build libs, then typecheck every workspace
pnpm test          # run the test suite in every workspace
```

Run one program at a time with `pnpm dev:api` or `pnpm dev:web`
(rebuild the libs first with `pnpm --filter @repo/shared --filter @repo/ui build` —
the `dev`/`build`/`typecheck` root scripts already handle that ordering).

The API listens on `PORT` (default `3001`):

```sh
curl http://localhost:3001/health
curl "http://localhost:3001/?name=Sam"
```

## Tests

Every workspace has its own Vitest config (`vitest.config.ts`) and colocated
`src/**/*.test.{ts,tsx}` tests, so each package works standalone straight
after `pnpm install` (workspace deps are aliased to their `src/`, no build
needed): node environment for `@repo/api`/`@repo/shared`, jsdom +
Testing Library for `@repo/web`/`@repo/ui`.

```sh
pnpm test                                   # all workspaces
pnpm --filter @repo/api test                # one package
pnpm --filter @repo/web test:watch          # watch mode
```

## shadcn/ui (`@repo/web`)

Tailwind CSS v4 and shadcn/ui are set up in `@repo/web`: components live in
`src/components/ui/`, the `cn()` helper in `src/lib/utils.ts`, theme tokens in
`src/index.css`, and the registry config in `apps/web/components.json` (`@`
alias to `src/` in both Vite and tsconfig). Add more components from
`apps/web` with `pnpm dlx shadcn@latest add <component> -y` — note the CLI
(4.24.1) currently emits `cn`/`radix-ui` imports that need fixing to
`@/lib/utils` and `@radix-ui/react-slot` (see `badge.tsx` for the pattern).
