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
```

Run one program at a time with `pnpm dev:api` or `pnpm dev:web`
(rebuild the libs first with `pnpm --filter @repo/shared --filter @repo/ui build` —
the `dev`/`build`/`typecheck` root scripts already handle that ordering).

The API listens on `PORT` (default `3001`):

```sh
curl http://localhost:3001/health
curl "http://localhost:3001/?name=Sam"
```
