# Graph Report - dooz-project  (2026-11-30)

## Corpus Check
- 108 files · ~98,086 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 22 file(s) not represented in the graph (top: .xml 12, (none) 4, .properties 2)

## Summary
- 1230 nodes · 3034 edges · 69 communities (38 shown, 31 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 35 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `02d94697`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- morris-engine.ts
- RoomCoordinator
- @angular/core
- NPM Runtime Dependencies
- device-storage.ts
- dooz.types.ts
- Android LAN Framing & Unit Tests
- NPM DevDependencies & Tooling
- App
- Android Store Billing Actions
- PlayerStats
- OnlineClient (WS & LAN State)
- daily-challenge.ts
- Android TCP LAN Transport Plugin
- Android Wi-Fi IP & Subnet Resolver
- Avatar System & Gravatar
- TwelveBilling
- runtime-config.ts
- Express SSR & WebSocket Server
- SoundFx WebAudio Synthesizer
- Myket & Bazaar RSA Billing Plugin
- NPM Scripts & Workflows
- build-mobile.mjs
- GameVariant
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
- server-rivalries.ts
- ChoiceSheet Bottom-Sheet UI
- Angular Lint & Test Architects
- Three.js 3D Stage Component
- Android MainActivity Plugin Registry
- Angular App Project Metadata
- parseLanInvite
- MorrisBoard
- RivalryStore Atomic Persistence
- Capacitor CLI Config
- StoreService
- app.ts
- ProfilePanel
- ColorPalettePicker
- dooz-3d-stage.ts
- RoundRecord
- online-server.test.mjs
- .setGameMode

## God Nodes (most connected - your core abstractions)
1. `App` - 104 edges
2. `@angular/core` - 46 edges
3. `StoreService` - 39 edges
4. `Player` - 36 edges
5. `OnlineClient` - 34 edges
6. `PlayerStats` - 34 edges
7. `DeviceStorage` - 32 edges
8. `GameVariant` - 31 edges
9. `getOpponent()` - 30 edges
10. `RoomCoordinator` - 29 edges

## Surprising Connections (you probably didn't know these)
- `StoreProgressState` --references--> `GameVariant`  [EXTRACTED]
  src/app/game/store.service.ts → src/app/game/dooz.types.ts
- `QuickEmote` --references--> `DoozIconName`  [EXTRACTED]
  src/app/game/dooz.types.ts → src/app/ui/dooz-icon.ts
- `MorrisSearchPosition` --references--> `MorrisState`  [EXTRACTED]
  src/app/game/morris-engine.ts → src/app/game/morris.types.ts
- `createPreviewMorrisState()` --calls--> `createInitialMorrisState()`  [EXTRACTED]
  src/app/app.ts → src/app/game/morris-engine.ts
- `App` --references--> `CellValue`  [EXTRACTED]
  src/app/app.ts → src/app/game/dooz.types.ts

## Import Cycles
- None detected.

## Communities (69 total, 31 thin omitted)

### Community 0 - "morris-engine.ts"
Cohesion: 0.10
Nodes (38): createPreviewMorrisState(), personalityMorris(), reviewMorris(), ADJACENCY_NINE, ADJACENCY_TWELVE, applyDecision(), applyMorrisMove(), applyMorrisPlace() (+30 more)

### Community 1 - "RoomCoordinator"
Cohesion: 0.07
Nodes (15): createEmptyBoard(), LanPlugin, LanSession, Event, LocalTestTransport, pairedSessions(), ClientWsMessage, generateRoomCode() (+7 more)

### Community 2 - "@angular/core"
Cohesion: 0.16
Nodes (12): @angular/common, @angular/core, CURATED_COLOR_SWATCHES, PaletteTarget, ENVIRONMENT_THEMES, EnvironmentOption, PersistentStats, NATIVE_TWELVE_BILLING (+4 more)

### Community 3 - "NPM Runtime Dependencies"
Cohesion: 0.06
Nodes (45): dependencies, @angular/cdk@^21.0.0, @angular/common@^21.0.0, @angular/compiler@^21.0.0, @angular/core@^21.0.0, @angular/forms@^21.0.0, @angular/material@^21.0.0, @angular/platform-server@^21.0.0 (+37 more)

### Community 4 - "device-storage.ts"
Cohesion: 0.07
Nodes (23): @capacitor/preferences@^8.0.0, @capacitor/preferences, AppLogEntry, DeviceStorage, FILE_PATH_BY_GROUP, FILE_STORAGE, FileStoragePlugin, GROUP_KEYS (+15 more)

### Community 5 - "dooz.types.ts"
Cohesion: 0.05
Nodes (73): PlayerAvatar, BotDefinition, personalityMove(), win(), CoachReview, MorrisLesson, DailyChallenge, AppliedMove (+65 more)

### Community 6 - "Android LAN Framing & Unit Tests"
Cohesion: 0.11
Nodes (4): ExampleInstrumentedTest, LanFrames, ExampleUnitTest, LanFramesTest

### Community 7 - "NPM DevDependencies & Tooling"
Cohesion: 0.08
Nodes (25): devDependencies, @angular/build@^21.0.0, @angular/cli@^21.0.0, @angular/compiler-cli@^21.0.0, cross-env@^10.1.0, jsdom@^27.0.0, postcss@^8.5.3, tailwindcss@^4.1.12 (+17 more)

### Community 9 - "Android Store Billing Actions"
Cohesion: 0.21
Nodes (5): DoozBillingPlugin, Action, OFFER, PURCHASE, RESTORE

### Community 10 - "PlayerStats"
Cohesion: 0.12
Nodes (5): AiStarterMode, EnvironmentTheme, ViewMode, emptyRecord(), PlayerStats

### Community 12 - "daily-challenge.ts"
Cohesion: 0.17
Nodes (4): challengeCode(), ShareCard, I18n, MESSAGES

### Community 14 - "Android Wi-Fi IP & Subnet Resolver"
Cohesion: 0.15
Nodes (3): LanAddresses, WifiLink, LanAddressesTest

### Community 15 - "Avatar System & Gravatar"
Cohesion: 0.12
Nodes (15): @angular/forms, AVATAR_ART_DIR, AVATAR_SVG_DIR, CARTOON_AVATARS, cartoonAvatarUrl(), gravatarUrl(), hashGravatarEmail(), LEGACY_CARTOON_AVATARS (+7 more)

### Community 18 - "runtime-config.ts"
Cohesion: 0.17
Nodes (6): @capacitor/core@^8.6.3, @capacitor/core, TestSocket, onlineSocketUrl(), RuntimeConfig, serverOrigin()

### Community 19 - "Express SSR & WebSocket Server"
Cohesion: 0.16
Nodes (11): rooms, server, settings, origin(), publicRuntimeSettings(), angularApp, app, browserDistFolder (+3 more)

### Community 23 - "NPM Scripts & Workflows"
Cohesion: 0.13
Nodes (15): scripts, android:init, android:open, android:sync, build, build:mobile, dev, lint (+7 more)

### Community 24 - "build-mobile.mjs"
Cohesion: 0.15
Nodes (8): build, envFile, root, settings, compile, online, root, { webPort }

### Community 25 - "GameVariant"
Cohesion: 0.16
Nodes (10): BotId, VariantEvolution, GameVariant, EconomyConfigShape, DailyResult, initial(), Journey, PlayerJourney (+2 more)

### Community 26 - "TypeScript Compiler Config"
Cohesion: 0.14
Nodes (13): compilerOptions, allowJs, esModuleInterop, module, moduleResolution, noEmitOnError, outDir, rootDir (+5 more)

### Community 27 - "ESLint Configuration"
Cohesion: 0.17
Nodes (10): angular, {defineConfig}, eslint, tseslint, angular-eslint@21.1.0, eslint@^9.39.1, typescript-eslint@8.47.0, angular-eslint (+2 more)

### Community 28 - "item-catalog.ts"
Cohesion: 0.05
Nodes (31): CartoonAvatar, AVATAR_PACK_100, AvatarPackCategory, AvatarPackEntry, CATS, KINDS, PACK_AVATAR_IDS, PACK_MAP (+23 more)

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
Cohesion: 0.33
Nodes (7): { onlinePort }, developmentSettings(), port(), { readFileSync }, readProjectSettings(), { resolve }, serverSettings()

### Community 39 - "CoinService"
Cohesion: 0.12
Nodes (11): CloudSyncAdapter, CoinPackBillingAdapter, CoinService, CoinTransaction, CoinWalletState, daysBetweenIso(), emptyWallet(), fnv1aHex() (+3 more)

### Community 40 - "store.service.ts"
Cohesion: 0.15
Nodes (18): BOTS, getBotById(), SEARCH_BY_BOT, ECONOMY_CONFIG, StarRating, calculateBotWinReward(), calculateTotalPoolByMode(), sum() (+10 more)

### Community 41 - "server-rivalries.ts"
Cohesion: 0.29
Nodes (4): GuestIdentity, Journal, Meeting, Rivalry

### Community 43 - "Angular Lint & Test Architects"
Cohesion: 0.29
Nodes (7): architect, lint, test, builder, options, lintFilePatterns, builder

### Community 46 - "Angular App Project Metadata"
Cohesion: 0.33
Nodes (6): prefix, projectType, root, schematics, sourceRoot, app

### Community 51 - "Capacitor CLI Config"
Cohesion: 0.50
Nodes (3): config, @capacitor/cli@^8.0.0, @capacitor/cli

### Community 54 - "StoreService"
Cohesion: 0.13
Nodes (4): hashQaPass(), initialStoreState(), signStoreState(), StoreService

### Community 55 - "app.ts"
Cohesion: 0.12
Nodes (17): DoozHistoryPanel, HISTORY_ERAS, HistoryEra, VARIANT_EVOLUTION, BotRoster, JourneyPanel, BADGES, RivalryPanel (+9 more)

### Community 59 - "dooz-3d-stage.ts"
Cohesion: 0.15
Nodes (21): BoardColorTokens, ColorSwatch, getDefaultPieceHex(), hexToRgb(), hexToRgba(), mixHex(), normalizeHex(), PieceShades (+13 more)

## Knowledge Gaps
- **3 isolated node(s):** `OFFER`, `PURCHASE`, `RESTORE`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 368 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `App` connect `App` to `.onWindowKeyDown`, `morris-engine.ts`, `RoundRecord`, `@angular/core`, `.setGameMode`, `dooz.types.ts`, `PlayerStats`, `parseLanInvite`, `.onNativeBack`, `.startGame`, `.resetRoundState`, `app.ts`, `.goToTitleMenu`, `dooz-3d-stage.ts`, `.exitReplay`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **What connects `OFFER`, `PURCHASE`, `RESTORE` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `morris-engine.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10409745293466224 - nodes in this community are weakly interconnected._
- **Why does `@angular/core` connect `@angular/core` to `NPM Runtime Dependencies`, `device-storage.ts`, `dooz.types.ts`, `CoinService`, `store.service.ts`, `daily-challenge.ts`, `Avatar System & Gravatar`, `runtime-config.ts`, `app.ts`, `GameVariant`, `dooz-3d-stage.ts`, `item-catalog.ts`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `RoomCoordinator` be split into smaller, more focused modules?**
  _Cohesion score 0.07146087743102668 - nodes in this community are weakly interconnected._
- **Why does `OnlineClient` connect `OnlineClient (WS & LAN State)` to `RoomCoordinator`, `@angular/core`, `dooz.types.ts`, `runtime-config.ts`, `app.ts`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Should `NPM Runtime Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06183574879227053 - nodes in this community are weakly interconnected._