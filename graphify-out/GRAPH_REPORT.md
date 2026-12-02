# Graph Report - dooz-project  (2026-12-02)

## Corpus Check
- 122 files · ~114,214 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 22 file(s) not represented in the graph (top: .xml 12, (none) 4, .properties 2)

## Summary
- 1442 nodes · 3595 edges · 88 communities (47 shown, 41 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 37 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `53e814ff`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app.ts
- OnlineClient
- GameVariant
- NPM Runtime Dependencies
- device-storage.ts
- store.service.ts
- Android LAN Framing & Unit Tests
- NPM DevDependencies & Tooling
- App
- Android Store Billing Actions
- PlayerStats
- RoomCoordinator
- daily-challenge.ts
- Android TCP LAN Transport Plugin
- Android Wi-Fi IP & Subnet Resolver
- avatar.ts
- twelve-billing.ts
- app.config.ts
- Express SSR & WebSocket Server
- SoundFx WebAudio Synthesizer
- PlayTimerNotifyPlugin
- NPM Scripts & Workflows
- build-mobile.mjs
- player-journey.ts
- TypeScript Compiler Config
- ESLint Configuration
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
- avatar-pack-100.ts
- ColorPalettePicker
- ChoiceSheet Bottom-Sheet UI
- Angular Lint & Test Architects
- Three.js 3D Stage Component
- Android MainActivity Plugin Registry
- Angular App Project Metadata
- color-palette.ts
- RivalryStore Atomic Persistence
- Capacitor CLI Config
- BotRoster
- StoreItem
- GameMode
- ProfilePanel
- dooz.types.ts
- PlayTimerService
- @fontsource-variable/vazirmatn@^5.2.0
- player-stats.ts
- StoreService
- DoozHistoryPanel
- play-timer.service.ts
- online-client.ts
- play-timer.spec.ts
- PlayTimerNotifyPlugin.java
- PlayTimerRing
- RivalryPanel
- RoundRecord
- @angular/core
- Action
- MorrisBoard
- online-server.test.mjs
- three@^0.187.0
- AppModals
- @types/three@^0.187.0
- PlayerDashboard
- PlaySessionSummary
- @angular/platform-server@^21.0.0
- @capacitor/share
- motion@^12.23.24
- ws

## God Nodes (most connected - your core abstractions)
1. `App` - 127 edges
2. `@angular/core` - 54 edges
3. `PlayTimerService` - 46 edges
4. `StoreService` - 43 edges
5. `Player` - 40 edges
6. `PlayerStats` - 38 edges
7. `SoundFx` - 35 edges
8. `DeviceStorage` - 34 edges
9. `OnlineClient` - 34 edges
10. `GameVariant` - 33 edges

## Surprising Connections (you probably didn't know these)
- `MorrisSearchPosition` --references--> `MorrisState`  [EXTRACTED]
  src/app/game/morris-engine.ts → src/app/game/morris.types.ts
- `Journey` --references--> `BotId`  [EXTRACTED]
  src/app/game/player-journey.ts → src/app/game/bot-personalities.ts
- `AppliedMove` --references--> `CellValue`  [EXTRACTED]
  src/app/game/dooz-engine.ts → src/app/game/dooz.types.ts
- `createPreviewMorrisState()` --calls--> `createInitialMorrisState()`  [EXTRACTED]
  src/app/app.ts → src/app/game/morris-engine.ts
- `App` --references--> `CellValue`  [EXTRACTED]
  src/app/app.ts → src/app/game/dooz.types.ts

## Import Cycles
- None detected.

## Communities (88 total, 41 thin omitted)

### Community 0 - "app.ts"
Cohesion: 0.12
Nodes (31): ASSIST_WARNING_KEYS, AssistAction, HomeTab, PlayerAvatar, MorrisLesson, BoardRule, CellValue, Player (+23 more)

### Community 2 - "GameVariant"
Cohesion: 0.21
Nodes (8): BotId, getBotById(), VariantEvolution, GameVariant, EconomyConfigShape, BotWinRewardResult, getBotModeMaxCoins(), StoreProgressState

### Community 3 - "NPM Runtime Dependencies"
Cohesion: 0.06
Nodes (31): dependencies, @angular/cdk@^21.0.0, @angular/common@^21.0.0, @angular/compiler@^21.0.0, @angular/core@^21.0.0, @angular/forms@^21.0.0, @angular/material@^21.0.0, @angular/router@^21.0.0 (+23 more)

### Community 4 - "device-storage.ts"
Cohesion: 0.09
Nodes (18): @capacitor/preferences@^8.0.0, @capacitor/preferences, AppLogEntry, DeviceStorage, FILE_PATH_BY_GROUP, FILE_STORAGE, FileStoragePlugin, GROUP_KEYS (+10 more)

### Community 5 - "store.service.ts"
Cohesion: 0.16
Nodes (16): BotDefinition, BOTS, SEARCH_BY_BOT, Difficulty, ECONOMY_CONFIG, StarRating, calculateBotWinReward(), calculateLegacyRetroactiveCoins() (+8 more)

### Community 6 - "Android LAN Framing & Unit Tests"
Cohesion: 0.11
Nodes (4): ExampleInstrumentedTest, LanFrames, ExampleUnitTest, LanFramesTest

### Community 7 - "NPM DevDependencies & Tooling"
Cohesion: 0.10
Nodes (28): devDependencies, @angular/build@^21.0.0, @angular/cli@^21.0.0, @angular/compiler-cli@^21.0.0, cross-env@^10.1.0, jsdom@^27.0.0, postcss@^8.5.3, tailwindcss@^4.1.12 (+20 more)

### Community 10 - "PlayerStats"
Cohesion: 0.16
Nodes (4): ColorMode, EnvironmentTheme, ViewMode, PlayerStats

### Community 11 - "RoomCoordinator"
Cohesion: 0.07
Nodes (14): createEmptyBoard(), bytes(), LanPlugin, LanSession, LocalTestTransport, pairedSessions(), generateRoomCode(), randomHex() (+6 more)

### Community 12 - "daily-challenge.ts"
Cohesion: 0.15
Nodes (6): challengeCode(), ShareCard, MUSIC_PATHS, MusicTrack, Note, I18n

### Community 14 - "Android Wi-Fi IP & Subnet Resolver"
Cohesion: 0.15
Nodes (3): LanAddresses, WifiLink, LanAddressesTest

### Community 15 - "avatar.ts"
Cohesion: 0.13
Nodes (17): BUILT_IN_PORTRAITS, BuiltInAvatar, CARTOON_AVATARS, cartoonAvatarUrl(), gravatarUrl(), hashGravatarEmail(), isSafeCustomAvatarDataUrl(), LEGACY_CARTOON_AVATARS (+9 more)

### Community 17 - "twelve-billing.ts"
Cohesion: 0.13
Nodes (7): NATIVE_TWELVE_BILLING, Operation, plugin, native, TwelveBilling, TwelveBillingPlugin, TwelveStoreStatus

### Community 18 - "app.config.ts"
Cohesion: 0.16
Nodes (6): @capacitor/core, routes, TestSocket, onlineSocketUrl(), RuntimeConfig, serverOrigin()

### Community 19 - "Express SSR & WebSocket Server"
Cohesion: 0.14
Nodes (10): angularApp, app, browserDistFolder, reqHandler, GuestIdentity, Journal, Meeting, Rivalry (+2 more)

### Community 20 - "SoundFx WebAudio Synthesizer"
Cohesion: 0.11
Nodes (6): ImpactProfile, IMPACTS, PIECE_SOUNDS, PieceSound, renderImpact(), SoundFx

### Community 23 - "NPM Scripts & Workflows"
Cohesion: 0.13
Nodes (15): scripts, android:init, android:open, android:sync, build, build:mobile, dev, lint (+7 more)

### Community 24 - "build-mobile.mjs"
Cohesion: 0.15
Nodes (8): build, envFile, root, settings, compile, online, root, { webPort }

### Community 25 - "player-journey.ts"
Cohesion: 0.18
Nodes (6): BADGES, DailyResult, initial(), Journey, PlayerJourney, MatchOutcome

### Community 26 - "TypeScript Compiler Config"
Cohesion: 0.14
Nodes (13): compilerOptions, allowJs, esModuleInterop, module, moduleResolution, noEmitOnError, outDir, rootDir (+5 more)

### Community 27 - "ESLint Configuration"
Cohesion: 0.17
Nodes (10): angular, {defineConfig}, eslint, tseslint, angular-eslint@21.1.0, eslint@^9.39.1, typescript-eslint@8.47.0, angular-eslint (+2 more)

### Community 29 - "Angular SSR Config & Routes"
Cohesion: 0.21
Nodes (8): @angular/platform-browser@^21.0.0, @angular/ssr@^21.0.0, @angular/platform-browser, @angular/ssr, appConfig, config, serverConfig, serverRoutes

### Community 30 - "Project Source ZIP Allowlist Exporter"
Cohesion: 0.27
Nodes (8): ALLOWED_DIRS, ALLOWED_ROOT_FILES, buildZipBuffer(), collectSafeFiles(), crc32(), CRC_TABLE, createProjectZipArchive(), ZipEntry

### Community 31 - "Angular Serve & Proxy Targets"
Cohesion: 0.20
Nodes (10): serve, production, proxyConfig, budgets, buildTarget, outputHashing, builder, configurations (+2 more)

### Community 32 - "morris-engine.ts"
Cohesion: 0.06
Nodes (62): createPreviewMorrisState(), personalityMorris(), personalityMove(), win(), CoachReview, reviewMorris(), DailyChallenge, AppliedMove (+54 more)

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
Cohesion: 0.10
Nodes (11): CloudSyncAdapter, CoinPackBillingAdapter, CoinService, CoinTransaction, CoinWalletState, daysBetweenIso(), emptyWallet(), fnv1aHex() (+3 more)

### Community 40 - "avatar-pack-100.ts"
Cohesion: 0.12
Nodes (17): AVATAR_ERA_LABELS, AVATAR_PACK_100, ERAS, Figure, FIGURES, LEGACY_PACK_IDS, PACK_AVATAR_IDS, PACK_BY_ID (+9 more)

### Community 43 - "Angular Lint & Test Architects"
Cohesion: 0.29
Nodes (7): architect, lint, test, builder, options, lintFilePatterns, builder

### Community 46 - "Angular App Project Metadata"
Cohesion: 0.33
Nodes (6): prefix, projectType, root, schematics, sourceRoot, app

### Community 47 - "color-palette.ts"
Cohesion: 0.29
Nodes (12): ColorSwatch, CURATED_COLOR_SWATCHES, getDefaultPieceHex(), hexToRgb(), hexToRgba(), mixHex(), normalizeHex(), PieceShades (+4 more)

### Community 51 - "Capacitor CLI Config"
Cohesion: 0.50
Nodes (3): config, @capacitor/cli@^8.0.0, @capacitor/cli

### Community 54 - "StoreItem"
Cohesion: 0.08
Nodes (11): builtInAvatarDetails(), CartoonAvatar, ItemCategory, ItemTier, ItemCatalog, ItemPaletteSpec, PACK_STARTER_AVATARS, STORE_ITEMS (+3 more)

### Community 57 - "dooz.types.ts"
Cohesion: 0.16
Nodes (14): BoardColorTokens, CameraPreset, STAGE_ENV_CONFIG, StageEnvironmentConfig, DoozPieceSvg, BoardTheme, ENVIRONMENT_THEMES, GameState (+6 more)

### Community 58 - "PlayTimerService"
Cohesion: 0.12
Nodes (5): clampMinutes(), defaultSettings(), emptySessionStats(), hashPin(), PlayTimerService

### Community 60 - "player-stats.ts"
Cohesion: 0.17
Nodes (9): AiStarterMode, EnvironmentOption, COINS_PER_ROUND, count(), emptyRecord(), MatchResult, PlayerRecord, restoreRecord() (+1 more)

### Community 66 - "StoreService"
Cohesion: 0.12
Nodes (8): deriveNineLevelFromRecords(), emptyVariantRecords(), fnv1aHex(), hashQaPass(), initialStoreState(), signLegacyStoreState(), signStoreState(), StoreService

### Community 68 - "play-timer.service.ts"
Cohesion: 0.07
Nodes (18): @angular/common, PLAY_TIMER_CONFIG, PlayTimerConfigShape, PlayTimerPreset, TimerBackgroundBehavior, TimerEndBehavior, PlayTimerModal, NativePlayTimerNotify (+10 more)

### Community 69 - "online-client.ts"
Cohesion: 0.15
Nodes (16): checkLanStatus(), lanAvailable(), LanNetworkStatus, LanSettingsTarget, LocalEndpoint, LocalInvite, openLanSettings(), parseLanInvite() (+8 more)

### Community 70 - "play-timer.spec.ts"
Cohesion: 0.12
Nodes (4): createClock(), FakeNotifier, MemoryStorage, setup()

### Community 76 - "@angular/core"
Cohesion: 0.14
Nodes (17): @angular/core, @angular/forms, QaActionId, AVATAR_ERA_FILTERS, PaletteTarget, HISTORY_ERAS, HistoryEra, VARIANT_EVOLUTION (+9 more)

### Community 77 - "Action"
Cohesion: 0.50
Nodes (4): Action, OFFER, PURCHASE, RESTORE

### Community 80 - "online-server.test.mjs"
Cohesion: 0.15
Nodes (3): nextMessage(), output, tracks

## Knowledge Gaps
- **3 isolated node(s):** `OFFER`, `PURCHASE`, `RESTORE`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 439 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **41 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `App` connect `App` to `app.ts`, `morris-engine.ts`, `GameVariant`, `RoundRecord`, `.onWindowKeyDown`, `.resetRoundState`, `.startGame`, `GameMode`, `StoreItem`, `dooz.types.ts`, `.onNativeBack`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **What connects `OFFER`, `PURCHASE`, `RESTORE` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `app.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12317073170731707 - nodes in this community are weakly interconnected._
- **Why does `@angular/core` connect `@angular/core` to `app.ts`, `morris-engine.ts`, `NPM Runtime Dependencies`, `device-storage.ts`, `store.service.ts`, `online-client.ts`, `NPM DevDependencies & Tooling`, `CoinService`, `play-timer.service.ts`, `daily-challenge.ts`, `avatar.ts`, `twelve-billing.ts`, `app.config.ts`, `StoreItem`, `dooz.types.ts`, `player-stats.ts`, `Angular SSR Config & Routes`, `player-journey.ts`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `NPM Runtime Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06451612903225806 - nodes in this community are weakly interconnected._
- **Why does `PlayTimerService` connect `PlayTimerService` to `app.ts`, `@angular/core`, `play-timer.service.ts`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Should `device-storage.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0858974358974359 - nodes in this community are weakly interconnected._