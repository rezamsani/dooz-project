# Graph Report - dooz-project  (2026-12-02)

## Corpus Check
- 120 files · ~112,630 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 22 file(s) not represented in the graph (top: .xml 12, (none) 4, .properties 2)

## Summary
- 1421 nodes · 3557 edges · 91 communities (49 shown, 42 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 37 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `22d9466d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app.ts
- OnlineClient
- room-coordinator.ts
- NPM Runtime Dependencies
- device-storage.ts
- dooz-engine.ts
- Android LAN Framing & Unit Tests
- NPM DevDependencies & Tooling
- App
- Android Store Billing Actions
- PlayerStats
- RoomCoordinator
- LanSession
- Android TCP LAN Transport Plugin
- Android Wi-Fi IP & Subnet Resolver
- avatar.ts
- twelve-billing.ts
- @angular/router
- Express SSR & WebSocket Server
- SoundFx WebAudio Synthesizer
- PlayTimerNotifyPlugin
- NPM Scripts & Workflows
- online-server.test.mjs
- ItemCatalog
- TypeScript Compiler Config
- ESLint Configuration
- DeviceStorage
- Angular SSR Config & Routes
- Project Source ZIP Allowlist Exporter
- Angular Serve & Proxy Targets
- morris-engine.ts
- Dooz 2D 3x3 Board Component
- Angular Workspace Root Config
- Angular Build Configurations
- Angular SSR Build Options
- Capacitor Mobile Build Budget
- Project Settings & Env Overrides
- CoinService
- item-catalog.ts
- ColorPalettePicker
- ChoiceSheet Bottom-Sheet UI
- Angular Lint & Test Architects
- Three.js 3D Stage Component
- Android MainActivity Plugin Registry
- Angular App Project Metadata
- lan-session.spec.ts
- iran-portrait.ts
- RivalryStore Atomic Persistence
- Capacitor CLI Config
- DailyChallenge
- StoreItem
- PlayerProfile
- ProfilePanel
- i18n.ts
- PlayTimerService
- CloudSyncAdapter
- player-score.ts
- GameVariant
- server-rivalries.ts
- play-timer.service.ts
- online-client.ts
- play-timer.spec.ts
- PlayTimerNotifyPlugin.java
- PlayTimerNotifier
- PlayerAvatar
- PlayTimerModal
- dooz.types.ts
- @angular/core
- Action
- MorrisBoard
- PlayTimerNotifyPlugin
- build-mobile.mjs
- three@^0.187.0
- AppModals
- @types/three@^0.187.0
- RewardedAdAdapter
- PlayerDashboard
- PlaySessionSummary
- @angular/platform-server@^21.0.0
- @capacitor/share
- motion@^12.23.24
- ws

## God Nodes (most connected - your core abstractions)
1. `App` - 128 edges
2. `@angular/core` - 54 edges
3. `PlayTimerService` - 46 edges
4. `StoreService` - 43 edges
5. `Player` - 40 edges
6. `PlayerStats` - 38 edges
7. `DeviceStorage` - 34 edges
8. `OnlineClient` - 34 edges
9. `GameVariant` - 33 edges
10. `RoomCoordinator` - 29 edges

## Surprising Connections (you probably didn't know these)
- `MorrisSearchPosition` --references--> `MorrisState`  [EXTRACTED]
  src/app/game/morris-engine.ts → src/app/game/morris.types.ts
- `SocketMeta` --references--> `Player`  [EXTRACTED]
  src/app/game/room-coordinator.ts → src/app/game/dooz.types.ts
- `AppliedMove` --references--> `CellValue`  [EXTRACTED]
  src/app/game/dooz-engine.ts → src/app/game/dooz.types.ts
- `createPreviewMorrisState()` --calls--> `createInitialMorrisState()`  [EXTRACTED]
  src/app/app.ts → src/app/game/morris-engine.ts
- `App` --references--> `CellValue`  [EXTRACTED]
  src/app/app.ts → src/app/game/dooz.types.ts

## Import Cycles
- None detected.

## Communities (91 total, 42 thin omitted)

### Community 0 - "app.ts"
Cohesion: 0.12
Nodes (29): ASSIST_WARNING_KEYS, AssistAction, HomeTab, MorrisLesson, CameraPreset, DoozHistoryPanel, BoardRule, CellValue (+21 more)

### Community 2 - "room-coordinator.ts"
Cohesion: 0.13
Nodes (13): createPreviewMorrisState(), createEmptyBoard(), createInitialMorrisState(), getInitialPieceCount(), ServerWsMessage, ALLOWED_EMOTE_IDS, generateRoomCode(), GuestIdentity (+5 more)

### Community 3 - "NPM Runtime Dependencies"
Cohesion: 0.06
Nodes (31): dependencies, @angular/cdk@^21.0.0, @angular/common@^21.0.0, @angular/compiler@^21.0.0, @angular/core@^21.0.0, @angular/forms@^21.0.0, @angular/material@^21.0.0, @capacitor/android@^8.6.3 (+23 more)

### Community 4 - "device-storage.ts"
Cohesion: 0.13
Nodes (16): @capacitor/preferences@^8.0.0, @capacitor/preferences, AppLogEntry, FILE_PATH_BY_GROUP, FILE_STORAGE, FileStoragePlugin, GROUP_KEYS, GROUPS (+8 more)

### Community 5 - "dooz-engine.ts"
Cohesion: 0.16
Nodes (29): BotDefinition, personalityMorris(), personalityMove(), win(), SEARCH_BY_BOT, AppliedMove, applyMove(), checkWinner() (+21 more)

### Community 6 - "Android LAN Framing & Unit Tests"
Cohesion: 0.11
Nodes (4): ExampleInstrumentedTest, LanFrames, ExampleUnitTest, LanFramesTest

### Community 7 - "NPM DevDependencies & Tooling"
Cohesion: 0.10
Nodes (28): devDependencies, @angular/build@^21.0.0, @angular/cli@^21.0.0, @angular/compiler-cli@^21.0.0, cross-env@^10.1.0, jsdom@^27.0.0, postcss@^8.5.3, tailwindcss@^4.1.12 (+20 more)

### Community 11 - "RoomCoordinator"
Cohesion: 0.24
Nodes (4): RoomCoordinator, RoomIdentityStore, sanitizePlayerName(), sendJson()

### Community 12 - "LanSession"
Cohesion: 0.20
Nodes (3): LanPlugin, LanSession, ClientWsMessage

### Community 14 - "Android Wi-Fi IP & Subnet Resolver"
Cohesion: 0.15
Nodes (3): LanAddresses, WifiLink, LanAddressesTest

### Community 15 - "avatar.ts"
Cohesion: 0.19
Nodes (16): BUILT_IN_PORTRAITS, BuiltInAvatar, CARTOON_AVATARS, cartoonAvatarUrl(), gravatarUrl(), hashGravatarEmail(), isSafeCustomAvatarDataUrl(), LEGACY_CARTOON_AVATARS (+8 more)

### Community 17 - "twelve-billing.ts"
Cohesion: 0.08
Nodes (12): @capacitor/core, TestSocket, NATIVE_TWELVE_BILLING, Operation, plugin, native, TwelveBilling, TwelveBillingPlugin (+4 more)

### Community 18 - "@angular/router"
Cohesion: 0.50
Nodes (3): @angular/router@^21.0.0, @angular/router, routes

### Community 19 - "Express SSR & WebSocket Server"
Cohesion: 0.15
Nodes (12): rooms, server, settings, origin(), publicRuntimeSettings(), angularApp, app, browserDistFolder (+4 more)

### Community 23 - "NPM Scripts & Workflows"
Cohesion: 0.13
Nodes (15): scripts, android:init, android:open, android:sync, build, build:mobile, dev, lint (+7 more)

### Community 24 - "online-server.test.mjs"
Cohesion: 0.13
Nodes (5): nextMessage(), compile, online, root, { webPort }

### Community 26 - "TypeScript Compiler Config"
Cohesion: 0.14
Nodes (13): compilerOptions, allowJs, esModuleInterop, module, moduleResolution, noEmitOnError, outDir, rootDir (+5 more)

### Community 27 - "ESLint Configuration"
Cohesion: 0.17
Nodes (10): angular, {defineConfig}, eslint, tseslint, angular-eslint@21.1.0, eslint@^9.39.1, typescript-eslint@8.47.0, angular-eslint (+2 more)

### Community 29 - "Angular SSR Config & Routes"
Cohesion: 0.24
Nodes (7): @angular/platform-browser@^21.0.0, @angular/ssr@^21.0.0, @angular/platform-browser, @angular/ssr, config, serverConfig, serverRoutes

### Community 30 - "Project Source ZIP Allowlist Exporter"
Cohesion: 0.27
Nodes (8): ALLOWED_DIRS, ALLOWED_ROOT_FILES, buildZipBuffer(), collectSafeFiles(), crc32(), CRC_TABLE, createProjectZipArchive(), ZipEntry

### Community 31 - "Angular Serve & Proxy Targets"
Cohesion: 0.20
Nodes (10): serve, production, proxyConfig, budgets, buildTarget, outputHashing, builder, configurations (+2 more)

### Community 32 - "morris-engine.ts"
Cohesion: 0.11
Nodes (33): CoachReview, reviewMorris(), ADJACENCY_NINE, ADJACENCY_TWELVE, applyDecision(), applyMorrisMove(), applyMorrisPlace(), applyMorrisRemove() (+25 more)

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
Cohesion: 0.19
Nodes (5): CoinService, daysBetweenIso(), emptyWallet(), fnv1aHex(), signWalletState()

### Community 40 - "item-catalog.ts"
Cohesion: 0.15
Nodes (13): builtInAvatarDetails(), AVATAR_ERA_LABELS, AVATAR_PACK_100, ERAS, Figure, FIGURES, LEGACY_PACK_IDS, PACK_BY_ID (+5 more)

### Community 43 - "Angular Lint & Test Architects"
Cohesion: 0.29
Nodes (7): architect, lint, test, builder, options, lintFilePatterns, builder

### Community 46 - "Angular App Project Metadata"
Cohesion: 0.33
Nodes (6): prefix, projectType, root, schematics, sourceRoot, app

### Community 47 - "lan-session.spec.ts"
Cohesion: 0.13
Nodes (4): parseLanInvite(), Event, LocalTestTransport, pairedSessions()

### Community 48 - "iran-portrait.ts"
Cohesion: 0.22
Nodes (8): CACHE, ERA_MARKS, FIGURE_MARKS, Headwear, HEADWEAR, IranPortrait, PALETTES, PortraitEra

### Community 51 - "Capacitor CLI Config"
Cohesion: 0.50
Nodes (3): config, @capacitor/cli@^8.0.0, @capacitor/cli

### Community 54 - "StoreItem"
Cohesion: 0.14
Nodes (4): CartoonAvatar, ItemTier, StoreItem, StorePanel

### Community 57 - "i18n.ts"
Cohesion: 0.15
Nodes (21): BoardColorTokens, ColorSwatch, CURATED_COLOR_SWATCHES, getDefaultPieceHex(), hexToRgb(), hexToRgba(), mixHex(), normalizeHex() (+13 more)

### Community 58 - "PlayTimerService"
Cohesion: 0.12
Nodes (5): clampMinutes(), defaultSettings(), emptySessionStats(), hashPin(), PlayTimerService

### Community 60 - "player-score.ts"
Cohesion: 0.33
Nodes (5): COINS_PER_ROUND, count(), MatchResult, PlayerRecord, restoreRecord()

### Community 66 - "GameVariant"
Cohesion: 0.05
Nodes (35): BotId, BOTS, getBotById(), VariantEvolution, GameVariant, ECONOMY_CONFIG, EconomyConfigShape, StarRating (+27 more)

### Community 67 - "server-rivalries.ts"
Cohesion: 0.29
Nodes (4): GuestIdentity, Journal, Meeting, Rivalry

### Community 68 - "play-timer.service.ts"
Cohesion: 0.12
Nodes (14): @angular/common, appConfig, GameMode, PLAY_TIMER_CONFIG, PlayTimerConfigShape, PlayTimerPreset, NativePlayTimerNotify, PLAY_TIMER_NOTIFY_PLUGIN (+6 more)

### Community 69 - "online-client.ts"
Cohesion: 0.13
Nodes (14): QuickEmoteId, bytes(), checkLanStatus(), lanAvailable(), LanNetworkStatus, LanSettingsTarget, LocalEndpoint, LocalInvite (+6 more)

### Community 70 - "play-timer.spec.ts"
Cohesion: 0.12
Nodes (4): createClock(), FakeNotifier, MemoryStorage, setup()

### Community 73 - "PlayerAvatar"
Cohesion: 0.50
Nodes (3): PlayerAvatar, OnlinePlayerInfo, PlayerSlot

### Community 74 - "PlayTimerModal"
Cohesion: 0.16
Nodes (4): TimerBackgroundBehavior, TimerEndBehavior, PlayTimerModal, PlayTimerSettings

### Community 75 - "dooz.types.ts"
Cohesion: 0.10
Nodes (19): CoinPackBillingAdapter, CoinTransaction, CoinWalletState, HistoryEra, AiStarterMode, ENVIRONMENT_THEMES, EnvironmentOption, EnvironmentTheme (+11 more)

### Community 76 - "@angular/core"
Cohesion: 0.11
Nodes (17): @angular/core, @angular/forms, QaActionId, AVATAR_ERA_FILTERS, HISTORY_ERAS, VARIANT_EVOLUTION, PlayerAvatarComponent, challengeCode() (+9 more)

### Community 77 - "Action"
Cohesion: 0.50
Nodes (4): Action, OFFER, PURCHASE, RESTORE

### Community 80 - "build-mobile.mjs"
Cohesion: 0.29
Nodes (4): build, envFile, root, settings

## Knowledge Gaps
- **3 isolated node(s):** `OFFER`, `PURCHASE`, `RESTORE`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 431 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **42 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `App` connect `App` to `app.ts`, `morris-engine.ts`, `GameVariant`, `play-timer.service.ts`, `online-client.ts`, `PlayerAvatar`, `dooz.types.ts`, `lan-session.spec.ts`, `.startGame`, `.resetRoundState`, `StoreItem`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.098) - this node is a cross-community bridge._
- **What connects `OFFER`, `PURCHASE`, `RESTORE` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `app.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12312312312312312 - nodes in this community are weakly interconnected._
- **Why does `@angular/core` connect `@angular/core` to `app.ts`, `GameVariant`, `NPM Runtime Dependencies`, `play-timer.service.ts`, `device-storage.ts`, `online-client.ts`, `NPM DevDependencies & Tooling`, `item-catalog.ts`, `dooz.types.ts`, `avatar.ts`, `twelve-billing.ts`, `i18n.ts`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `room-coordinator.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `PlayTimerService` connect `PlayTimerService` to `app.ts`, `@angular/core`, `DeviceStorage`, `play-timer.service.ts`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `NPM Runtime Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06451612903225806 - nodes in this community are weakly interconnected._