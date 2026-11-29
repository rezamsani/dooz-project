# Graph Report - dooz-project  (2026-11-29)

## Corpus Check
- 106 files · ~86,923 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 22 file(s) not represented in the graph (top: .xml 12, (none) 4, .properties 2)

## Summary
- 1186 nodes · 2943 edges · 66 communities (38 shown, 28 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 35 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0abcbe19`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Morris Engine, Bots & Coach Review
- RoomCoordinator
- DailyChallenge
- NPM Runtime Dependencies
- parseLanInvite
- store-panel.ts
- Android LAN Framing & Unit Tests
- NPM DevDependencies & Tooling
- App Root Orchestrator (app.ts)
- Android Store Billing Actions
- PlayerStats Service
- OnlineClient (WS & LAN State)
- I18n
- Android TCP LAN Transport Plugin
- Android Wi-Fi IP & Subnet Resolver
- Avatar System & Gravatar
- LanSession
- device-storage.ts
- Express SSR & WebSocket Server
- SoundFx WebAudio Synthesizer
- Myket & Bazaar RSA Billing Plugin
- NPM Scripts & Workflows
- build-mobile.mjs
- PlayerJourney
- TypeScript Compiler Config
- ESLint Configuration
- item-catalog.ts
- Angular SSR Config & Routes
- Project Source ZIP Allowlist Exporter
- Angular Serve & Proxy Targets
- Dooz 2D 3x3 Board Component
- Angular Workspace Root Config
- Angular Build Configurations
- Angular SSR Build Options
- Capacitor Mobile Build Budget
- Project Settings & Env Overrides
- CoinService
- store.service.ts
- TestSocket
- ChoiceSheet Bottom-Sheet UI
- Angular Lint & Test Architects
- Three.js 3D Stage Component
- Android MainActivity Plugin Registry
- Angular App Project Metadata
- lan-session.spec.ts
- RivalryStore Atomic Persistence
- Capacitor CLI Config
- online-client.ts
- StoreService
- CloudSyncAdapter
- RewardedAdAdapter
- Round History & Score Records
- app.ts
- RuntimeConfig
- online-server.test.mjs

## God Nodes (most connected - your core abstractions)
1. `App` - 96 edges
2. `@angular/core` - 45 edges
3. `StoreService` - 36 edges
4. `Player` - 36 edges
5. `OnlineClient` - 34 edges
6. `PlayerStats` - 34 edges
7. `DeviceStorage` - 32 edges
8. `GameVariant` - 31 edges
9. `getOpponent()` - 30 edges
10. `RoomCoordinator` - 29 edges

## Surprising Connections (you probably didn't know these)
- `VariantEvolution` --references--> `GameVariant`  [EXTRACTED]
  src/app/game/dooz-history-panel.ts → src/app/game/dooz.types.ts
- `createPreviewMorrisState()` --calls--> `createInitialMorrisState()`  [EXTRACTED]
  src/app/app.ts → src/app/game/morris-engine.ts
- `App` --references--> `CellValue`  [EXTRACTED]
  src/app/app.ts → src/app/game/dooz.types.ts
- `App` --references--> `WinResult`  [EXTRACTED]
  src/app/app.ts → src/app/game/dooz.types.ts
- `App` --references--> `MorrisState`  [EXTRACTED]
  src/app/app.ts → src/app/game/morris.types.ts

## Import Cycles
- None detected.

## Communities (66 total, 28 thin omitted)

### Community 0 - "Morris Engine, Bots & Coach Review"
Cohesion: 0.05
Nodes (85): createPreviewMorrisState(), BotDefinition, personalityMorris(), personalityMove(), win(), SEARCH_BY_BOT, CoachReview, MorrisLesson (+77 more)

### Community 1 - "RoomCoordinator"
Cohesion: 0.19
Nodes (7): createEmptyBoard(), generateRoomCode(), RoomCoordinator, RoomIdentityStore, sanitizePlayerName(), sanitizeRoomCode(), sendJson()

### Community 3 - "NPM Runtime Dependencies"
Cohesion: 0.06
Nodes (43): dependencies, @angular/cdk@^21.0.0, @angular/common@^21.0.0, @angular/compiler@^21.0.0, @angular/core@^21.0.0, @angular/forms@^21.0.0, @angular/material@^21.0.0, @angular/platform-server@^21.0.0 (+35 more)

### Community 5 - "store-panel.ts"
Cohesion: 0.16
Nodes (13): BoardColorTokens, CameraPreset, STAGE_ENV_CONFIG, StageEnvironmentConfig, DoozPieceSvg, BoardTheme, ColorMode, EnvironmentTheme (+5 more)

### Community 6 - "Android LAN Framing & Unit Tests"
Cohesion: 0.11
Nodes (4): ExampleInstrumentedTest, LanFrames, ExampleUnitTest, LanFramesTest

### Community 7 - "NPM DevDependencies & Tooling"
Cohesion: 0.08
Nodes (25): devDependencies, @angular/build@^21.0.0, @angular/cli@^21.0.0, @angular/compiler-cli@^21.0.0, cross-env@^10.1.0, jsdom@^27.0.0, postcss@^8.5.3, tailwindcss@^4.1.12 (+17 more)

### Community 9 - "Android Store Billing Actions"
Cohesion: 0.21
Nodes (5): DoozBillingPlugin, Action, OFFER, PURCHASE, RESTORE

### Community 10 - "PlayerStats Service"
Cohesion: 0.06
Nodes (22): ColorSwatch, CURATED_COLOR_SWATCHES, getDefaultPieceHex(), hexToRgb(), hexToRgba(), mixHex(), normalizeHex(), ColorPalettePicker (+14 more)

### Community 11 - "OnlineClient (WS & LAN State)"
Cohesion: 0.13
Nodes (4): PlayerAvatar, OnlineClient, OnlinePlayerInfo, PlayerSlot

### Community 14 - "Android Wi-Fi IP & Subnet Resolver"
Cohesion: 0.15
Nodes (3): LanAddresses, WifiLink, LanAddressesTest

### Community 15 - "Avatar System & Gravatar"
Cohesion: 0.14
Nodes (14): @angular/core, AVATAR_ART_DIR, AVATAR_SVG_DIR, CARTOON_AVATARS, cartoonAvatarUrl(), gravatarUrl(), hashGravatarEmail(), isSvgAvatar() (+6 more)

### Community 17 - "LanSession"
Cohesion: 0.19
Nodes (4): LanPlugin, LanSession, ClientWsMessage, OnlineRoomManager

### Community 18 - "device-storage.ts"
Cohesion: 0.05
Nodes (25): @capacitor/preferences, AppLogEntry, DeviceStorage, FILE_PATH_BY_GROUP, FILE_STORAGE, FileStoragePlugin, GROUP_KEYS, GROUPS (+17 more)

### Community 19 - "Express SSR & WebSocket Server"
Cohesion: 0.14
Nodes (10): angularApp, app, browserDistFolder, reqHandler, GuestIdentity, Journal, Meeting, Rivalry (+2 more)

### Community 23 - "NPM Scripts & Workflows"
Cohesion: 0.13
Nodes (15): scripts, android:init, android:open, android:sync, build, build:mobile, dev, lint (+7 more)

### Community 24 - "build-mobile.mjs"
Cohesion: 0.14
Nodes (8): build, envFile, root, settings, compile, online, root, { webPort }

### Community 26 - "TypeScript Compiler Config"
Cohesion: 0.14
Nodes (13): compilerOptions, allowJs, esModuleInterop, module, moduleResolution, noEmitOnError, outDir, rootDir (+5 more)

### Community 27 - "ESLint Configuration"
Cohesion: 0.17
Nodes (10): angular, {defineConfig}, eslint, tseslint, angular-eslint@21.1.0, eslint@^9.39.1, typescript-eslint@8.47.0, angular-eslint (+2 more)

### Community 28 - "item-catalog.ts"
Cohesion: 0.10
Nodes (9): CartoonAvatar, ItemCategory, ItemTier, ItemCatalog, ItemPaletteSpec, STORE_ITEMS, StoreItem, UnlockCondition (+1 more)

### Community 29 - "Angular SSR Config & Routes"
Cohesion: 0.16
Nodes (11): @angular/platform-browser@^21.0.0, @angular/router@^21.0.0, @angular/ssr@^21.0.0, @angular/platform-browser, @angular/router, @angular/ssr, appConfig, config (+3 more)

### Community 30 - "Project Source ZIP Allowlist Exporter"
Cohesion: 0.27
Nodes (8): ALLOWED_DIRS, ALLOWED_ROOT_FILES, buildZipBuffer(), collectSafeFiles(), crc32(), CRC_TABLE, createProjectZipArchive(), ZipEntry

### Community 31 - "Angular Serve & Proxy Targets"
Cohesion: 0.20
Nodes (10): serve, production, proxyConfig, budgets, buildTarget, outputHashing, builder, configurations (+2 more)

### Community 34 - "Angular Workspace Root Config"
Cohesion: 0.22
Nodes (8): cli, analytics, packageManager, schematicCollections, newProjectRoot, projects, $schema, version

### Community 35 - "Angular Build Configurations"
Cohesion: 0.22
Nodes (9): build, builder, configurations, defaultConfiguration, development, buildTarget, extractLicenses, optimization (+1 more)

### Community 36 - "Angular SSR Build Options"
Cohesion: 0.22
Nodes (9): options, assets, browser, outputMode, server, ssr, styles, tsConfig (+1 more)

### Community 37 - "Capacitor Mobile Build Budget"
Cohesion: 0.22
Nodes (9): mobile, budgets, optimization, outputHashing, outputMode, outputPath, server, sourceMap (+1 more)

### Community 38 - "Project Settings & Env Overrides"
Cohesion: 0.23
Nodes (12): { onlinePort }, rooms, server, settings, developmentSettings(), origin(), port(), publicRuntimeSettings() (+4 more)

### Community 39 - "CoinService"
Cohesion: 0.26
Nodes (5): CoinService, daysBetweenIso(), emptyWallet(), fnv1aHex(), signWalletState()

### Community 40 - "store.service.ts"
Cohesion: 0.10
Nodes (28): BotId, BOTS, getBotById(), CoinPackBillingAdapter, CoinTransaction, CoinWalletState, GameVariant, ECONOMY_CONFIG (+20 more)

### Community 43 - "Angular Lint & Test Architects"
Cohesion: 0.29
Nodes (7): architect, lint, test, builder, options, lintFilePatterns, builder

### Community 46 - "Angular App Project Metadata"
Cohesion: 0.33
Nodes (6): prefix, projectType, root, schematics, sourceRoot, app

### Community 47 - "lan-session.spec.ts"
Cohesion: 0.16
Nodes (3): Event, LocalTestTransport, pairedSessions()

### Community 51 - "Capacitor CLI Config"
Cohesion: 0.50
Nodes (3): config, @capacitor/cli@^8.0.0, @capacitor/cli

### Community 52 - "online-client.ts"
Cohesion: 0.11
Nodes (17): QuickEmoteId, bytes(), checkLanStatus(), lanAvailable(), LanNetworkStatus, LanSettingsTarget, LocalEndpoint, LocalInvite (+9 more)

### Community 54 - "StoreService"
Cohesion: 0.12
Nodes (6): emptyVariantRecords(), fnv1aHex(), hashQaPass(), initialStoreState(), signStoreState(), StoreService

### Community 59 - "app.ts"
Cohesion: 0.11
Nodes (28): @angular/common, @angular/forms, DoozHistoryPanel, HISTORY_ERAS, HistoryEra, VARIANT_EVOLUTION, VariantEvolution, AiStarterMode (+20 more)

### Community 66 - "RuntimeConfig"
Cohesion: 0.16
Nodes (8): @capacitor/share@^8.0.0, @capacitor/core, @capacitor/share, challengeCode(), ShareCard, onlineSocketUrl(), RuntimeConfig, serverOrigin()

### Community 67 - "online-server.test.mjs"
Cohesion: 0.20
Nodes (3): ws@^8.23.0, ws, nextMessage()

## Knowledge Gaps
- **3 isolated node(s):** `OFFER`, `PURCHASE`, `RESTORE`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 348 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `App` connect `App Root Orchestrator (app.ts)` to `Morris Engine, Bots & Coach Review`, `Keyboard Shortcuts Handler`, `parseLanInvite`, `store.service.ts`, `OnlineClient (WS & LAN State)`, `Match Lifecycle Control`, `device-storage.ts`, `online-client.ts`, `.resetRoundState`, `.stopReplayAutoPlay`, `Round History & Score Records`, `app.ts`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **What connects `OFFER`, `PURCHASE`, `RESTORE` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Morris Engine, Bots & Coach Review` be split into smaller, more focused modules?**
  _Cohesion score 0.05357142857142857 - nodes in this community are weakly interconnected._
- **Why does `@angular/core` connect `Avatar System & Gravatar` to `Morris Engine, Bots & Coach Review`, `RuntimeConfig`, `NPM Runtime Dependencies`, `store-panel.ts`, `store.service.ts`, `PlayerStats Service`, `device-storage.ts`, `online-client.ts`, `app.ts`, `item-catalog.ts`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `NPM Runtime Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06342494714587738 - nodes in this community are weakly interconnected._
- **Why does `OnlineClient` connect `OnlineClient (WS & LAN State)` to `Morris Engine, Bots & Coach Review`, `RuntimeConfig`, `LanSession`, `device-storage.ts`, `online-client.ts`, `app.ts`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Should `Android LAN Framing & Unit Tests` be split into smaller, more focused modules?**
  _Cohesion score 0.10574712643678161 - nodes in this community are weakly interconnected._