# Express SSR & WebSocket Server

> 19 nodes · cohesion 0.14

## Key Concepts

- **server.ts** (17 connections) — `src/server.ts`
- **server-rooms.ts** (12 connections) — `src/server-rooms.ts`
- **dev-online-server.ts** (11 connections) — `src/dev-online-server.ts`
- **publicRuntimeSettings()** (7 connections) — `src/project-settings.cjs`
- **OnlineRoomManager** (6 connections) — `src/server-rooms.ts`
- **ws** (4 connections) — `package.json`
- **ref_node_http** (3 connections)
- **server** (2 connections) — `src/dev-online-server.ts`
- **origin()** (2 connections) — `src/project-settings.cjs`
- **ref_node_stream** (1 connections)
- **rooms** (1 connections) — `src/dev-online-server.ts`
- **settings** (1 connections) — `src/dev-online-server.ts`
- **angularApp** (1 connections) — `src/server.ts`
- **app** (1 connections) — `src/server.ts`
- **browserDistFolder** (1 connections) — `src/server.ts`
- **reqHandler** (1 connections) — `src/server.ts`
- **roomManager** (1 connections) — `src/server.ts`
- **.handleUpgrade()** (1 connections) — `src/server-rooms.ts`
- **settings** (1 connections) — `src/server.ts`

## Relationships

- [Project Settings & Env Overrides](Project_Settings_&_Env_Overrides.md) (8 shared connections)
- [RoomCoordinator, LAN & 3x3 Engine](RoomCoordinator,_LAN_&_3x3_Engine.md) (4 shared connections)
- [Project Source ZIP Allowlist Exporter](Project_Source_ZIP_Allowlist_Exporter.md) (3 shared connections)
- [Online Server Integration Test Suite](Online_Server_Integration_Test_Suite.md) (2 shared connections)
- [Rivalry & Identity Data Models](Rivalry_&_Identity_Data_Models.md) (2 shared connections)
- [NPM DevDependencies & Tooling](NPM_DevDependencies_&_Tooling.md) (1 shared connections)
- [NPM Runtime Dependencies](NPM_Runtime_Dependencies.md) (1 shared connections)
- [Dev Runner & Mobile Build Scripts](Dev_Runner_&_Mobile_Build_Scripts.md) (1 shared connections)
- [Angular SSR Config & Routes](Angular_SSR_Config_&_Routes.md) (1 shared connections)
- [Capacitor & Express Core Packages](Capacitor_&_Express_Core_Packages.md) (1 shared connections)
- [RivalryStore Atomic Persistence](RivalryStore_Atomic_Persistence.md) (1 shared connections)
- [Core Game Types & 3D Stage Config](Core_Game_Types_&_3D_Stage_Config.md) (1 shared connections)

## Source Files

- `package.json`
- `src/dev-online-server.ts`
- `src/project-settings.cjs`
- `src/server-rooms.ts`
- `src/server.ts`

## Audit Trail

- EXTRACTED: 49 (98%)
- INFERRED: 1 (2%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*