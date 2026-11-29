# Graph Report - dooz-project  (2026-11-29)

## Corpus Check
- 106 files · ~91,499 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 22 file(s) not represented in the graph (top: .xml 12, (none) 4, .properties 2)

## Summary
- 1187 nodes · 2944 edges · 66 communities (41 shown, 25 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 35 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c7ae019f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- morris-engine.ts
- RoomCoordinator
- DailyChallenge
- NPM Runtime Dependencies
- DeviceStorage
- app.ts
- Android LAN Framing & Unit Tests
- NPM DevDependencies & Tooling
- App
- Android Store Billing Actions
- PlayerStats
- OnlineClient (WS & LAN State)
- device-storage.ts
- Android TCP LAN Transport Plugin
- Android Wi-Fi IP & Subnet Resolver
- Avatar System & Gravatar
- LanSession
- twelve-billing.ts
- Express SSR & WebSocket Server
- SoundFx WebAudio Synthesizer
- player-score.ts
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
- dooz-engine.ts
- Dooz 2D 3x3 Board Component
- Angular Workspace Root Config
- Angular Build Configurations
- Angular SSR Build Options
- Capacitor Mobile Build Budget
- Project Settings & Env Overrides
- CoinService
- store.service.ts
- server-rivalries.ts
- ChoiceSheet Bottom-Sheet UI
- Angular Lint & Test Architects
- Three.js 3D Stage Component
- Android MainActivity Plugin Registry
- Angular App Project Metadata
- lan-session.spec.ts
- MorrisBoard
- RivalryStore Atomic Persistence
- Capacitor CLI Config
- online-client.ts
- CoachReview
- StoreService
- BotRoster
- ProfilePanel
- createSharedMemFs
- dooz.types.ts
- @capacitor/app
- online-server.test.mjs

## God Nodes (most connected - your core abstractions)
1. `App` - 96 edges
2. `@angular/core` - 45 edges
3. `Player` - 36 edges
4. `StoreService` - 36 edges
5. `OnlineClient` - 34 edges
6. `PlayerStats` - 34 edges
7. `DeviceStorage` - 32 edges
8. `GameVariant` - 31 edges
9. `getOpponent()` - 30 edges
10. `RoomCoordinator` - 29 edges

## Surprising Connections (you probably didn't know these)
- `AppliedMove` --references--> `CellValue`  [EXTRACTED]
  src/app/game/dooz-engine.ts → src/app/game/dooz.types.ts
- `MorrisBoard` --references--> `MorrisNodeCoord`  [EXTRACTED]
  src/app/game/morris-board.ts → src/app/game/morris.types.ts
- `LanSession` --references--> `RoomCoordinator`  [EXTRACTED]
  src/app/game/lan-session.ts → src/app/game/room-coordinator.ts
- `LanSession` --references--> `RoomPeer`  [EXTRACTED]
  src/app/game/lan-session.ts → src/app/game/room-coordinator.ts
- `pairedSessions()` --calls--> `LanSession`  [EXTRACTED]
  src/app/game/lan-session.spec.ts → src/app/game/lan-session.ts

## Import Cycles
- None detected.

## Communities (66 total, 25 thin omitted)

### Community 0 - "morris-engine.ts"
Cohesion: 0.13
Nodes (33): BotDefinition, personalityMorris(), SEARCH_BY_BOT, reviewMorris(), Difficulty, ADJACENCY_NINE, ADJACENCY_TWELVE, applyDecision() (+25 more)

### Community 1 - "RoomCoordinator"
Cohesion: 0.20
Nodes (6): generateRoomCode(), RoomCoordinator, RoomIdentityStore, sanitizePlayerName(), sanitizeRoomCode(), sendJson()

### Community 3 - "NPM Runtime Dependencies"
Cohesion: 0.05
Nodes (37): dependencies, @angular/cdk@^21.0.0, @angular/common@^21.0.0, @angular/compiler@^21.0.0, @angular/core@^21.0.0, @angular/forms@^21.0.0, @angular/material@^21.0.0, @angular/platform-server@^21.0.0 (+29 more)

### Community 5 - "app.ts"
Cohesion: 0.10
Nodes (38): createPreviewMorrisState(), PlayerAvatar, MorrisLesson, CameraPreset, createEmptyBoard(), BoardRule, CellValue, Player (+30 more)

### Community 6 - "Android LAN Framing & Unit Tests"
Cohesion: 0.11
Nodes (4): ExampleInstrumentedTest, LanFrames, ExampleUnitTest, LanFramesTest

### Community 7 - "NPM DevDependencies & Tooling"
Cohesion: 0.10
Nodes (28): devDependencies, @angular/build@^21.0.0, @angular/cli@^21.0.0, @angular/compiler-cli@^21.0.0, cross-env@^10.1.0, jsdom@^27.0.0, postcss@^8.5.3, tailwindcss@^4.1.12 (+20 more)

### Community 8 - "App"
Cohesion: 0.05
Nodes (4): App, GameMode, RoundRecord, ChoiceOption

### Community 9 - "Android Store Billing Actions"
Cohesion: 0.21
Nodes (5): DoozBillingPlugin, Action, OFFER, PURCHASE, RESTORE

### Community 10 - "PlayerStats"
Cohesion: 0.14
Nodes (3): AiStarterMode, MatchOutcome, PlayerStats

### Community 12 - "device-storage.ts"
Cohesion: 0.18
Nodes (14): @capacitor/preferences, AppLogEntry, FILE_PATH_BY_GROUP, FILE_STORAGE, FileStoragePlugin, GROUP_KEYS, GROUPS, KEY_TO_GROUP (+6 more)

### Community 14 - "Android Wi-Fi IP & Subnet Resolver"
Cohesion: 0.15
Nodes (3): LanAddresses, WifiLink, LanAddressesTest

### Community 15 - "Avatar System & Gravatar"
Cohesion: 0.16
Nodes (12): AVATAR_ART_DIR, AVATAR_SVG_DIR, CARTOON_AVATARS, cartoonAvatarUrl(), gravatarUrl(), hashGravatarEmail(), isSvgAvatar(), LEGACY_CARTOON_AVATARS (+4 more)

### Community 17 - "LanSession"
Cohesion: 0.18
Nodes (4): LanPlugin, LanSession, ClientWsMessage, OnlineRoomManager

### Community 18 - "twelve-billing.ts"
Cohesion: 0.07
Nodes (13): @capacitor/core@^8.6.3, @capacitor/core, TestSocket, NATIVE_TWELVE_BILLING, Operation, plugin, native, TwelveBilling (+5 more)

### Community 19 - "Express SSR & WebSocket Server"
Cohesion: 0.16
Nodes (11): rooms, server, settings, origin(), publicRuntimeSettings(), angularApp, app, browserDistFolder (+3 more)

### Community 21 - "player-score.ts"
Cohesion: 0.25
Nodes (6): COINS_PER_ROUND, count(), emptyRecord(), MatchResult, PlayerRecord, restoreRecord()

### Community 23 - "NPM Scripts & Workflows"
Cohesion: 0.13
Nodes (15): scripts, android:init, android:open, android:sync, build, build:mobile, dev, lint (+7 more)

### Community 24 - "build-mobile.mjs"
Cohesion: 0.15
Nodes (8): build, envFile, root, settings, compile, online, root, { webPort }

### Community 26 - "TypeScript Compiler Config"
Cohesion: 0.14
Nodes (13): compilerOptions, allowJs, esModuleInterop, module, moduleResolution, noEmitOnError, outDir, rootDir (+5 more)

### Community 27 - "ESLint Configuration"
Cohesion: 0.17
Nodes (10): angular, {defineConfig}, eslint, tseslint, angular-eslint@21.1.0, eslint@^9.39.1, typescript-eslint@8.47.0, angular-eslint (+2 more)

### Community 28 - "item-catalog.ts"
Cohesion: 0.09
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

### Community 32 - "dooz-engine.ts"
Cohesion: 0.19
Nodes (24): personalityMove(), win(), AppliedMove, applyMove(), checkWinner(), chooseAiMove(), evaluateBoardHeuristic(), findImmediateWinningMove() (+16 more)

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
Cohesion: 0.33
Nodes (7): { onlinePort }, developmentSettings(), port(), { readFileSync }, readProjectSettings(), { resolve }, serverSettings()

### Community 39 - "CoinService"
Cohesion: 0.13
Nodes (11): @angular/common, CloudSyncAdapter, CoinPackBillingAdapter, CoinService, CoinTransaction, CoinWalletState, daysBetweenIso(), emptyWallet() (+3 more)

### Community 40 - "store.service.ts"
Cohesion: 0.11
Nodes (26): BotId, BOTS, getBotById(), VariantEvolution, GameVariant, ECONOMY_CONFIG, EconomyConfigShape, StarRating (+18 more)

### Community 41 - "server-rivalries.ts"
Cohesion: 0.29
Nodes (4): GuestIdentity, Journal, Meeting, Rivalry

### Community 43 - "Angular Lint & Test Architects"
Cohesion: 0.29
Nodes (7): architect, lint, test, builder, options, lintFilePatterns, builder

### Community 46 - "Angular App Project Metadata"
Cohesion: 0.33
Nodes (6): prefix, projectType, root, schematics, sourceRoot, app

### Community 47 - "lan-session.spec.ts"
Cohesion: 0.12
Nodes (4): parseLanInvite(), Event, LocalTestTransport, pairedSessions()

### Community 51 - "Capacitor CLI Config"
Cohesion: 0.50
Nodes (3): config, @capacitor/cli@^8.0.0, @capacitor/cli

### Community 52 - "online-client.ts"
Cohesion: 0.12
Nodes (13): bytes(), checkLanStatus(), lanAvailable(), LanNetworkStatus, LanSettingsTarget, LocalEndpoint, LocalInvite, openLanSettings() (+5 more)

### Community 54 - "StoreService"
Cohesion: 0.15
Nodes (4): hashQaPass(), initialStoreState(), signStoreState(), StoreService

### Community 59 - "dooz.types.ts"
Cohesion: 0.05
Nodes (52): @angular/core, @angular/forms, BoardColorTokens, ColorSwatch, CURATED_COLOR_SWATCHES, getDefaultPieceHex(), hexToRgb(), hexToRgba() (+44 more)

### Community 66 - "@capacitor/app"
Cohesion: 0.20
Nodes (6): @capacitor/app@^8.1.2, @capacitor/share@^8.0.0, motion@^12.23.24, @capacitor/app, @capacitor/share, motion

## Knowledge Gaps
- **3 isolated node(s):** `OFFER`, `PURCHASE`, `RESTORE`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 349 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `@angular/core` connect `dooz.types.ts` to `NPM Runtime Dependencies`, `DeviceStorage`, `app.ts`, `NPM DevDependencies & Tooling`, `CoinService`, `store.service.ts`, `device-storage.ts`, `Avatar System & Gravatar`, `twelve-billing.ts`, `item-catalog.ts`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **What connects `OFFER`, `PURCHASE`, `RESTORE` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `morris-engine.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12564102564102564 - nodes in this community are weakly interconnected._
- **Why does `App` connect `App` to `morris-engine.ts`, `dooz-engine.ts`, `app.ts`, `store.service.ts`, `PlayerStats`, `lan-session.spec.ts`, `twelve-billing.ts`, `online-client.ts`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Should `NPM Runtime Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05405405405405406 - nodes in this community are weakly interconnected._
- **Why does `PlayerStats` connect `PlayerStats` to `DeviceStorage`, `app.ts`, `store.service.ts`, `device-storage.ts`, `player-score.ts`, `dooz.types.ts`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `app.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10285714285714286 - nodes in this community are weakly interconnected._