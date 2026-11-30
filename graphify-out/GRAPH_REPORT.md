# Graph Report - dooz-project  (2026-11-30)

## Corpus Check
- 119 files · ~109,603 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 22 file(s) not represented in the graph (top: .xml 12, (none) 4, .properties 2)

## Summary
- 1400 nodes · 3479 edges · 87 communities (47 shown, 40 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 36 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b7c33237`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app.ts
- OnlineClient
- NPM Runtime Dependencies
- device-storage.ts
- morris-engine.ts
- Android LAN Framing & Unit Tests
- NPM DevDependencies & Tooling
- App
- Android Store Billing Actions
- PlayerStats
- RoomCoordinator
- LanSession
- Android TCP LAN Transport Plugin
- Android Wi-Fi IP & Subnet Resolver
- Avatar System & Gravatar
- TwelveBilling
- runtime-config.ts
- Express SSR & WebSocket Server
- SoundFx WebAudio Synthesizer
- PlayTimerNotifyPlugin
- NPM Scripts & Workflows
- build-mobile.mjs
- PlayerJourney
- TypeScript Compiler Config
- ESLint Configuration
- StoreItem
- Angular SSR Config & Routes
- Project Source ZIP Allowlist Exporter
- Angular Serve & Proxy Targets
- room-coordinator.ts
- Dooz 2D 3x3 Board Component
- Angular Workspace Root Config
- Angular Build Configurations
- Angular SSR Build Options
- Capacitor Mobile Build Budget
- Project Settings & Env Overrides
- CoinService
- store.service.ts
- PlayerDashboard
- ChoiceSheet Bottom-Sheet UI
- Angular Lint & Test Architects
- Three.js 3D Stage Component
- Android MainActivity Plugin Registry
- Angular App Project Metadata
- lan-session.spec.ts
- online-server.test.mjs
- RivalryStore Atomic Persistence
- Capacitor CLI Config
- twelve-billing.ts
- StoreService
- @angular/core
- ProfilePanel
- dooz-3d-stage.ts
- PlayTimerService
- DoozIconName
- player-journey.ts
- server-rivalries.ts
- play-timer.service.ts
- online-client.ts
- play-timer.spec.ts
- PlayTimerNotifyPlugin.java
- play-timer-notifier.ts
- DeviceStorage
- PlayTimerModal
- PlayTimerNotifier
- RoundRecord
- Action
- MorrisBoard
- MemoryStorage
- FakeNotifier
- TestSocket
- AppModals
- player-score.ts
- parseLanInvite
- hashQaPass

## God Nodes (most connected - your core abstractions)
1. `App` - 115 edges
2. `@angular/core` - 54 edges
3. `StoreService` - 43 edges
4. `PlayTimerService` - 43 edges
5. `Player` - 40 edges
6. `PlayerStats` - 38 edges
7. `DeviceStorage` - 34 edges
8. `OnlineClient` - 34 edges
9. `GameVariant` - 33 edges
10. `getOpponent()` - 30 edges

## Surprising Connections (you probably didn't know these)
- `StoreProgressState` --references--> `GameVariant`  [EXTRACTED]
  src/app/game/store.service.ts → src/app/game/dooz.types.ts
- `MorrisSearchPosition` --references--> `MorrisState`  [EXTRACTED]
  src/app/game/morris-engine.ts → src/app/game/morris.types.ts
- `PlayerSlot` --references--> `PlayerAvatar`  [EXTRACTED]
  src/app/game/room-coordinator.ts → src/app/game/avatar.ts
- `SocketMeta` --references--> `Player`  [EXTRACTED]
  src/app/game/room-coordinator.ts → src/app/game/dooz.types.ts
- `AppliedMove` --references--> `CellValue`  [EXTRACTED]
  src/app/game/dooz-engine.ts → src/app/game/dooz.types.ts

## Import Cycles
- None detected.

## Communities (87 total, 40 thin omitted)

### Community 0 - "app.ts"
Cohesion: 0.11
Nodes (41): @angular/common, PlayerAvatar, MorrisLesson, BoardRule, CellValue, ENVIRONMENT_THEMES, EnvironmentTheme, GameMode (+33 more)

### Community 3 - "NPM Runtime Dependencies"
Cohesion: 0.06
Nodes (48): dependencies, @angular/cdk@^21.0.0, @angular/common@^21.0.0, @angular/compiler@^21.0.0, @angular/core@^21.0.0, @angular/forms@^21.0.0, @angular/material@^21.0.0, @angular/platform-server@^21.0.0 (+40 more)

### Community 4 - "device-storage.ts"
Cohesion: 0.13
Nodes (16): @capacitor/preferences, AppLogEntry, FILE_PATH_BY_GROUP, FILE_STORAGE, FileStoragePlugin, GROUP_KEYS, GROUPS, isMissingFileError() (+8 more)

### Community 5 - "morris-engine.ts"
Cohesion: 0.06
Nodes (60): personalityMorris(), personalityMove(), win(), CoachReview, reviewMorris(), DailyChallenge, AppliedMove, applyMove() (+52 more)

### Community 6 - "Android LAN Framing & Unit Tests"
Cohesion: 0.11
Nodes (4): ExampleInstrumentedTest, LanFrames, ExampleUnitTest, LanFramesTest

### Community 7 - "NPM DevDependencies & Tooling"
Cohesion: 0.08
Nodes (25): devDependencies, @angular/build@^21.0.0, @angular/cli@^21.0.0, @angular/compiler-cli@^21.0.0, cross-env@^10.1.0, jsdom@^27.0.0, postcss@^8.5.3, tailwindcss@^4.1.12 (+17 more)

### Community 11 - "RoomCoordinator"
Cohesion: 0.23
Nodes (3): RoomCoordinator, RoomIdentityStore, sendJson()

### Community 12 - "LanSession"
Cohesion: 0.19
Nodes (4): LanPlugin, LanSession, ClientWsMessage, OnlineRoomManager

### Community 14 - "Android Wi-Fi IP & Subnet Resolver"
Cohesion: 0.15
Nodes (3): LanAddresses, WifiLink, LanAddressesTest

### Community 15 - "Avatar System & Gravatar"
Cohesion: 0.07
Nodes (31): AVATAR_ART_DIR, AVATAR_SVG_DIR, CARTOON_AVATARS, gravatarUrl(), hashGravatarEmail(), isSafeCustomAvatarDataUrl(), LEGACY_CARTOON_AVATARS, MAX_CUSTOM_AVATAR_BYTES (+23 more)

### Community 18 - "runtime-config.ts"
Cohesion: 0.29
Nodes (3): onlineSocketUrl(), RuntimeConfig, serverOrigin()

### Community 19 - "Express SSR & WebSocket Server"
Cohesion: 0.16
Nodes (11): rooms, server, settings, origin(), publicRuntimeSettings(), angularApp, app, browserDistFolder (+3 more)

### Community 23 - "NPM Scripts & Workflows"
Cohesion: 0.13
Nodes (15): scripts, android:init, android:open, android:sync, build, build:mobile, dev, lint (+7 more)

### Community 24 - "build-mobile.mjs"
Cohesion: 0.15
Nodes (8): build, envFile, root, settings, compile, online, root, { webPort }

### Community 25 - "PlayerJourney"
Cohesion: 0.20
Nodes (5): VariantEvolution, GameVariant, EconomyConfigShape, initial(), PlayerJourney

### Community 26 - "TypeScript Compiler Config"
Cohesion: 0.14
Nodes (13): compilerOptions, allowJs, esModuleInterop, module, moduleResolution, noEmitOnError, outDir, rootDir (+5 more)

### Community 27 - "ESLint Configuration"
Cohesion: 0.17
Nodes (10): angular, {defineConfig}, eslint, tseslint, angular-eslint@21.1.0, eslint@^9.39.1, typescript-eslint@8.47.0, angular-eslint (+2 more)

### Community 28 - "StoreItem"
Cohesion: 0.09
Nodes (12): CartoonAvatar, cartoonAvatarUrl(), ItemCategory, ItemTier, ItemCatalog, ItemPaletteSpec, PACK_STARTER_AVATARS, PACK_THEME_LABELS (+4 more)

### Community 29 - "Angular SSR Config & Routes"
Cohesion: 0.16
Nodes (11): @angular/platform-browser@^21.0.0, @angular/router@^21.0.0, @angular/ssr@^21.0.0, @angular/platform-browser, @angular/router, @angular/ssr, appConfig, config (+3 more)

### Community 30 - "Project Source ZIP Allowlist Exporter"
Cohesion: 0.27
Nodes (8): ALLOWED_DIRS, ALLOWED_ROOT_FILES, buildZipBuffer(), collectSafeFiles(), crc32(), CRC_TABLE, createProjectZipArchive(), ZipEntry

### Community 31 - "Angular Serve & Proxy Targets"
Cohesion: 0.20
Nodes (10): serve, production, proxyConfig, budgets, buildTarget, outputHashing, builder, configurations (+2 more)

### Community 32 - "room-coordinator.ts"
Cohesion: 0.17
Nodes (14): createPreviewMorrisState(), normalizeAvatar(), createEmptyBoard(), createInitialMorrisState(), getInitialPieceCount(), ALLOWED_EMOTE_IDS, generateRoomCode(), PlayerSlot (+6 more)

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
Cohesion: 0.10
Nodes (11): CloudSyncAdapter, CoinPackBillingAdapter, CoinService, CoinTransaction, CoinWalletState, daysBetweenIso(), emptyWallet(), fnv1aHex() (+3 more)

### Community 40 - "store.service.ts"
Cohesion: 0.16
Nodes (19): BotDefinition, BOTS, getBotById(), SEARCH_BY_BOT, Difficulty, ECONOMY_CONFIG, StarRating, BotWinRewardResult (+11 more)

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

### Community 52 - "twelve-billing.ts"
Cohesion: 0.36
Nodes (5): NATIVE_TWELVE_BILLING, Operation, plugin, native, TwelveStoreStatus

### Community 54 - "StoreService"
Cohesion: 0.12
Nodes (4): emptyVariantRecords(), initialStoreState(), signStoreState(), StoreService

### Community 55 - "@angular/core"
Cohesion: 0.09
Nodes (21): @angular/core, @angular/forms, QaActionId, DoozHistoryPanel, HISTORY_ERAS, VARIANT_EVOLUTION, PlaySessionSummary, PLAY_TIMER_CONFIG (+13 more)

### Community 57 - "dooz-3d-stage.ts"
Cohesion: 0.11
Nodes (23): BoardColorTokens, ColorSwatch, CURATED_COLOR_SWATCHES, getDefaultPieceHex(), hexToRgb(), hexToRgba(), mixHex(), normalizeHex() (+15 more)

### Community 58 - "PlayTimerService"
Cohesion: 0.11
Nodes (5): clampMinutes(), defaultSettings(), emptySessionStats(), hashPin(), PlayTimerService

### Community 60 - "DoozIconName"
Cohesion: 0.25
Nodes (5): HistoryEra, EnvironmentOption, QuickEmote, AdSlotComponent, DoozIconName

### Community 66 - "player-journey.ts"
Cohesion: 0.20
Nodes (8): BotId, BotRoster, JourneyPanel, BADGES, DailyResult, Journey, MatchOutcome, getBotModeMaxCoins()

### Community 67 - "server-rivalries.ts"
Cohesion: 0.29
Nodes (4): GuestIdentity, Journal, Meeting, Rivalry

### Community 68 - "play-timer.service.ts"
Cohesion: 0.29
Nodes (5): PlayTimerConfigShape, PlayTimerPreset, TimerBackgroundBehavior, TimerEndBehavior, PlayTimerSettings

### Community 69 - "online-client.ts"
Cohesion: 0.12
Nodes (13): bytes(), checkLanStatus(), lanAvailable(), LanNetworkStatus, LanSettingsTarget, LocalEndpoint, LocalInvite, openLanSettings() (+5 more)

### Community 70 - "play-timer.spec.ts"
Cohesion: 0.25
Nodes (4): TIMER_CLOCK, TimerClockAdapter, createClock(), setup()

### Community 72 - "play-timer-notifier.ts"
Cohesion: 0.29
Nodes (3): NativePlayTimerNotify, PLAY_TIMER_NOTIFY_PLUGIN, PlayTimerNotifyPlugin

### Community 77 - "Action"
Cohesion: 0.50
Nodes (4): Action, OFFER, PURCHASE, RESTORE

### Community 83 - "player-score.ts"
Cohesion: 0.25
Nodes (6): COINS_PER_ROUND, count(), emptyRecord(), MatchResult, PlayerRecord, restoreRecord()

## Knowledge Gaps
- **3 isolated node(s):** `OFFER`, `PURCHASE`, `RESTORE`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 428 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **40 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `App` connect `App` to `app.ts`, `.onWindowKeyDown`, `morris-engine.ts`, `online-client.ts`, `PlayerStats`, `RoundRecord`, `parseLanInvite`, `.startGame`, `.stopReplayAutoPlay`, `.resetRoundState`, `twelve-billing.ts`, `.onNativeBack`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **What connects `OFFER`, `PURCHASE`, `RESTORE` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `app.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._
- **Why does `@angular/core` connect `@angular/core` to `app.ts`, `player-journey.ts`, `NPM Runtime Dependencies`, `device-storage.ts`, `play-timer.spec.ts`, `CoinService`, `store.service.ts`, `play-timer-notifier.ts`, `Avatar System & Gravatar`, `runtime-config.ts`, `twelve-billing.ts`, `dooz-3d-stage.ts`, `StoreItem`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Should `NPM Runtime Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05782312925170068 - nodes in this community are weakly interconnected._
- **Why does `PlayTimerService` connect `PlayTimerService` to `app.ts`, `StoreItem`, `play-timer.spec.ts`, `@angular/core`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `device-storage.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1341991341991342 - nodes in this community are weakly interconnected._