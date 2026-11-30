# Graph Report - dooz-project  (2026-11-30)

## Corpus Check
- 118 files · ~108,107 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 22 file(s) not represented in the graph (top: .xml 12, (none) 4, .properties 2)

## Summary
- 1387 nodes · 3435 edges · 87 communities (49 shown, 38 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 36 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d5951ae0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- room-coordinator.ts
- RoomCoordinator
- RewardedAdAdapter
- NPM Runtime Dependencies
- device-storage.ts
- dooz-engine.ts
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
- ItemCatalog
- Dooz 2D 3x3 Board Component
- Angular Workspace Root Config
- Angular Build Configurations
- Angular SSR Build Options
- Capacitor Mobile Build Budget
- Project Settings & Env Overrides
- CoinService
- store.service.ts
- DailyChallenge
- ChoiceSheet Bottom-Sheet UI
- Angular Lint & Test Architects
- Three.js 3D Stage Component
- Android MainActivity Plugin Registry
- Angular App Project Metadata
- lan-session.spec.ts
- morris-board.ts
- RivalryStore Atomic Persistence
- Capacitor CLI Config
- PlayerProfile
- StoreService
- @angular/core
- ProfilePanel
- color-palette.ts
- PlayTimerService
- dooz.types.ts
- avatar-pack-100.ts
- DoozHistoryPanel
- online-server.test.mjs
- play-timer.service.ts
- online-client.ts
- play-timer.spec.ts
- PlayTimerNotifyPlugin.java
- LanSession
- DeviceStorage
- PlayTimerModal
- PlayTimerNotifier
- RoundRecord
- Action
- player-journey.ts
- createSharedMemFs
- morris-engine.ts
- store.service.ts
- item-catalog.ts
- player-score.ts
- TestSocket
- PlayerDashboard
- PlayTimerNotifyPlugin

## God Nodes (most connected - your core abstractions)
1. `App` - 112 edges
2. `@angular/core` - 53 edges
3. `PlayTimerService` - 43 edges
4. `StoreService` - 40 edges
5. `Player` - 40 edges
6. `PlayerStats` - 35 edges
7. `DeviceStorage` - 34 edges
8. `OnlineClient` - 34 edges
9. `GameVariant` - 33 edges
10. `getOpponent()` - 30 edges

## Surprising Connections (you probably didn't know these)
- `BotVariantRecord` --references--> `StarRating`  [EXTRACTED]
  src/app/game/store.service.ts → src/app/game/economy.config.ts
- `MorrisSearchPosition` --references--> `MorrisState`  [EXTRACTED]
  src/app/game/morris-engine.ts → src/app/game/morris.types.ts
- `Journey` --references--> `BotId`  [EXTRACTED]
  src/app/game/player-journey.ts → src/app/game/bot-personalities.ts
- `EconomyConfigShape` --references--> `GameVariant`  [EXTRACTED]
  src/app/game/economy.config.ts → src/app/game/dooz.types.ts
- `AppliedMove` --references--> `CellValue`  [EXTRACTED]
  src/app/game/dooz-engine.ts → src/app/game/dooz.types.ts

## Import Cycles
- None detected.

## Communities (87 total, 38 thin omitted)

### Community 0 - "room-coordinator.ts"
Cohesion: 0.14
Nodes (31): PlayerAvatar, MorrisLesson, CameraPreset, BoardRule, CellValue, GameMode, GameState, MoveSnapshot (+23 more)

### Community 1 - "RoomCoordinator"
Cohesion: 0.19
Nodes (7): createEmptyBoard(), generateRoomCode(), RoomCoordinator, RoomIdentityStore, sanitizePlayerName(), sanitizeRoomCode(), sendJson()

### Community 3 - "NPM Runtime Dependencies"
Cohesion: 0.07
Nodes (42): dependencies, @angular/cdk@^21.0.0, @angular/common@^21.0.0, @angular/compiler@^21.0.0, @angular/core@^21.0.0, @angular/forms@^21.0.0, @angular/material@^21.0.0, @angular/platform-server@^21.0.0 (+34 more)

### Community 4 - "device-storage.ts"
Cohesion: 0.15
Nodes (16): @capacitor/preferences@^8.0.0, @capacitor/preferences, AppLogEntry, FILE_PATH_BY_GROUP, FILE_STORAGE, FileStoragePlugin, GROUP_KEYS, GROUPS (+8 more)

### Community 5 - "dooz-engine.ts"
Cohesion: 0.15
Nodes (26): personalityMove(), win(), CoachReview, AppliedMove, applyMove(), checkWinner(), chooseAiMove(), evaluateBoardHeuristic() (+18 more)

### Community 6 - "Android LAN Framing & Unit Tests"
Cohesion: 0.11
Nodes (4): ExampleInstrumentedTest, LanFrames, ExampleUnitTest, LanFramesTest

### Community 7 - "NPM DevDependencies & Tooling"
Cohesion: 0.08
Nodes (25): devDependencies, @angular/build@^21.0.0, @angular/cli@^21.0.0, @angular/compiler-cli@^21.0.0, cross-env@^10.1.0, jsdom@^27.0.0, postcss@^8.5.3, tailwindcss@^4.1.12 (+17 more)

### Community 14 - "Android Wi-Fi IP & Subnet Resolver"
Cohesion: 0.15
Nodes (3): LanAddresses, WifiLink, LanAddressesTest

### Community 15 - "Avatar System & Gravatar"
Cohesion: 0.17
Nodes (12): AVATAR_ART_DIR, AVATAR_SVG_DIR, CARTOON_AVATARS, gravatarUrl(), hashGravatarEmail(), isSafeCustomAvatarDataUrl(), LEGACY_CARTOON_AVATARS, MAX_CUSTOM_AVATAR_BYTES (+4 more)

### Community 17 - "TwelveBilling"
Cohesion: 0.13
Nodes (7): NATIVE_TWELVE_BILLING, Operation, plugin, native, TwelveBilling, TwelveBillingPlugin, TwelveStoreStatus

### Community 18 - "runtime-config.ts"
Cohesion: 0.16
Nodes (8): @capacitor/share@^8.0.0, @capacitor/core, @capacitor/share, challengeCode(), ShareCard, onlineSocketUrl(), RuntimeConfig, serverOrigin()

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

### Community 28 - "StoreItem"
Cohesion: 0.16
Nodes (4): CartoonAvatar, ItemTier, StoreItem, StorePanel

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
Cohesion: 0.14
Nodes (14): CloudSyncAdapter, CoinPackBillingAdapter, CoinTransaction, CoinWalletState, ECONOMY_CONFIG, EconomyConfigShape, StarRating, calculateBotWinReward() (+6 more)

### Community 43 - "Angular Lint & Test Architects"
Cohesion: 0.29
Nodes (7): architect, lint, test, builder, options, lintFilePatterns, builder

### Community 46 - "Angular App Project Metadata"
Cohesion: 0.33
Nodes (6): prefix, projectType, root, schematics, sourceRoot, app

### Community 47 - "lan-session.spec.ts"
Cohesion: 0.16
Nodes (3): Event, LocalTestTransport, pairedSessions()

### Community 48 - "morris-board.ts"
Cohesion: 0.19
Nodes (7): MorrisBoard, MorrisEdge, MorrisMill, MorrisNodeCoord, MorrisSnapshot, MorrisTurnAction, MorrisVariant

### Community 51 - "Capacitor CLI Config"
Cohesion: 0.50
Nodes (3): config, @capacitor/cli@^8.0.0, @capacitor/cli

### Community 54 - "StoreService"
Cohesion: 0.13
Nodes (5): emptyVariantRecords(), fnv1aHex(), initialStoreState(), signStoreState(), StoreService

### Community 55 - "@angular/core"
Cohesion: 0.10
Nodes (21): @angular/core, @angular/forms, cartoonAvatarUrl(), HISTORY_ERAS, HistoryEra, VARIANT_EVOLUTION, DoozPieceSvg, QuickEmote (+13 more)

### Community 57 - "color-palette.ts"
Cohesion: 0.15
Nodes (14): ColorSwatch, CURATED_COLOR_SWATCHES, getDefaultPieceHex(), hexToRgb(), hexToRgba(), mixHex(), normalizeHex(), ColorPalettePicker (+6 more)

### Community 58 - "PlayTimerService"
Cohesion: 0.12
Nodes (3): clampMinutes(), hashPin(), PlayTimerService

### Community 59 - "dooz.types.ts"
Cohesion: 0.20
Nodes (15): BoardColorTokens, STAGE_ENV_CONFIG, StageEnvironmentConfig, AiStarterMode, BoardTheme, ColorMode, ENVIRONMENT_THEMES, EnvironmentOption (+7 more)

### Community 60 - "avatar-pack-100.ts"
Cohesion: 0.15
Nodes (18): AVATAR_PACK_100, AvatarPackEntry, CATS, KINDS, PACK_MAP, RAW_PACK, renderAccessory(), renderAnimalSvg() (+10 more)

### Community 67 - "online-server.test.mjs"
Cohesion: 0.20
Nodes (3): ws@^8.23.0, ws, nextMessage()

### Community 68 - "play-timer.service.ts"
Cohesion: 0.14
Nodes (17): @angular/common, PLAY_TIMER_CONFIG, PlayTimerConfigShape, PlayTimerPreset, TimerBackgroundBehavior, TimerEndBehavior, NativePlayTimerNotify, PLAY_TIMER_NOTIFY_PLUGIN (+9 more)

### Community 69 - "online-client.ts"
Cohesion: 0.12
Nodes (13): bytes(), checkLanStatus(), lanAvailable(), LanNetworkStatus, LanSettingsTarget, LocalEndpoint, LocalInvite, openLanSettings() (+5 more)

### Community 70 - "play-timer.spec.ts"
Cohesion: 0.12
Nodes (4): createClock(), FakeNotifier, MemoryStorage, setup()

### Community 72 - "LanSession"
Cohesion: 0.18
Nodes (4): LanPlugin, LanSession, ClientWsMessage, OnlineRoomManager

### Community 77 - "Action"
Cohesion: 0.50
Nodes (4): Action, OFFER, PURCHASE, RESTORE

### Community 78 - "player-journey.ts"
Cohesion: 0.19
Nodes (7): BOTS, BotRoster, JourneyPanel, BADGES, DailyResult, initial(), Journey

### Community 80 - "morris-engine.ts"
Cohesion: 0.10
Nodes (39): createPreviewMorrisState(), BotDefinition, personalityMorris(), SEARCH_BY_BOT, reviewMorris(), Difficulty, ADJACENCY_NINE, ADJACENCY_TWELVE (+31 more)

### Community 81 - "store.service.ts"
Cohesion: 0.20
Nodes (11): BotId, getBotById(), VariantEvolution, GameVariant, BotWinRewardResult, getBotModeMaxCoins(), BotVariantRecord, hashQaPass() (+3 more)

### Community 82 - "item-catalog.ts"
Cohesion: 0.29
Nodes (6): AvatarPackCategory, ItemPaletteSpec, PACK_STARTER_AVATARS, PACK_THEME_LABELS, STORE_ITEMS, UnlockCondition

### Community 83 - "player-score.ts"
Cohesion: 0.33
Nodes (5): COINS_PER_ROUND, count(), MatchResult, PlayerRecord, restoreRecord()

## Knowledge Gaps
- **3 isolated node(s):** `OFFER`, `PURCHASE`, `RESTORE`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 426 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **38 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `App` connect `App` to `room-coordinator.ts`, `online-client.ts`, `RoundRecord`, `morris-engine.ts`, `.startGame`, `.resetRoundState`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **What connects `OFFER`, `PURCHASE`, `RESTORE` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `room-coordinator.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14439946018893388 - nodes in this community are weakly interconnected._
- **Why does `@angular/core` connect `@angular/core` to `room-coordinator.ts`, `NPM Runtime Dependencies`, `device-storage.ts`, `play-timer.service.ts`, `store.service.ts`, `player-journey.ts`, `Avatar System & Gravatar`, `morris-board.ts`, `store.service.ts`, `item-catalog.ts`, `runtime-config.ts`, `TwelveBilling`, `color-palette.ts`, `dooz.types.ts`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `NPM Runtime Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06533776301218161 - nodes in this community are weakly interconnected._
- **Why does `PlayerStats` connect `PlayerStats` to `room-coordinator.ts`, `device-storage.ts`, `store.service.ts`, `player-journey.ts`, `store.service.ts`, `@angular/core`, `color-palette.ts`, `dooz.types.ts`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Should `Android LAN Framing & Unit Tests` be split into smaller, more focused modules?**
  _Cohesion score 0.10574712643678161 - nodes in this community are weakly interconnected._