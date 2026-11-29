# Angular SSR Config & Routes

> 11 nodes · cohesion 0.24

## Key Concepts

- **app.config.server.ts** (9 connections) — `src/app/app.config.server.ts`
- **main.server.ts** (6 connections) — `src/main.server.ts`
- **@angular/ssr** (5 connections) — `package.json`
- **@angular/platform-browser** (4 connections) — `package.json`
- **app.routes.server.ts** (3 connections) — `src/app/app.routes.server.ts`
- **@angular/platform-browser@^21.0.0** (2 connections) — `package.json`
- **@angular/ssr@^21.0.0** (2 connections) — `package.json`
- **config** (2 connections) — `src/app/app.config.server.ts`
- **serverRoutes** (2 connections) — `src/app/app.routes.server.ts`
- **serverConfig** (1 connections) — `src/app/app.config.server.ts`
- **bootstrap()** (1 connections) — `src/main.server.ts`

## Relationships

- [App Bootstrap & DeviceStorage Allowlist](App_Bootstrap_&_DeviceStorage_Allowlist.md) (3 shared connections)
- [NPM Runtime Dependencies](NPM_Runtime_Dependencies.md) (2 shared connections)
- [NPM DevDependencies & Tooling](NPM_DevDependencies_&_Tooling.md) (2 shared connections)
- [History Panel & Variant Timeline](History_Panel_&_Variant_Timeline.md) (2 shared connections)
- [Express SSR & WebSocket Server](Express_SSR_&_WebSocket_Server.md) (1 shared connections)
- [App Root Orchestrator (app.ts)](App_Root_Orchestrator_app.ts.md) (1 shared connections)

## Source Files

- `package.json`
- `src/app/app.config.server.ts`
- `src/app/app.routes.server.ts`
- `src/main.server.ts`

## Audit Trail

- EXTRACTED: 24 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*