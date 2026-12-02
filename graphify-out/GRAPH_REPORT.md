# Graph Report - dooz-project  (2026-12-02)

## Corpus Check
- 122 files · ~115,271 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 22 file(s) not represented in the graph (top: .xml 12, (none) 4, .properties 2)

## Summary
- 1448 nodes · 3611 edges · 79 communities (49 shown, 30 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 37 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a337220b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- bot-personalities.ts
- OnlineClient
- morris-engine.ts
- NPM Runtime Dependencies
- device-storage.ts
- store.service.ts
- Android LAN Framing & Unit Tests
- NPM DevDependencies & Tooling
- App
- com.getcapacitor.PluginCall
- PlayerStats
- RoomCoordinator
- I18n
- LanTransportPlugin
- .findWifiLink
- avatar.ts
- twelve-billing.ts
- app.config.ts
- Express SSR & WebSocket Server
- SoundFx WebAudio Synthesizer
- room-coordinator.ts
- NPM Scripts & Workflows
- build-mobile.mjs
- coin.service.ts
- TypeScript Compiler Config
- ESLint Configuration
- Angular SSR Config & Routes
- Project Source ZIP Allowlist Exporter
- Angular Serve & Proxy Targets
- DailyChallenge
- Dooz 2D 3x3 Board Component
- Angular Workspace Root Config
- Angular Build Configurations
- Angular SSR Build Options
- Capacitor Mobile Build Budget
- Project Settings & Env Overrides
- CoinService
- avatar-pack-100.ts
- server-rivalries.ts
- ChoiceSheet Bottom-Sheet UI
- Angular Lint & Test Architects
- Three.js 3D Stage Component
- MainActivity.java
- Angular App Project Metadata
- DeviceStorage
- RivalryStore Atomic Persistence
- TimerClockAdapter
- createSharedMemFs
- StoreItem
- LanSession
- ProfilePanel
- dooz.types.ts
- PlayTimerService
- lan-session.spec.ts
- PlayTimerModal
- parseLanInvite
- PlayerProfile
- @angular/common
- online-client.ts
- play-timer.spec.ts
- PlayTimerNotifyPlugin.java
- item-catalog.ts
- RoundRecord
- @angular/core
- app.ts
- MorrisBoard
- online-server.test.mjs
- AppModals

## God Nodes (most connected - your core abstractions)
1. `App` - 132 edges
2. `@angular/core` - 54 edges
3. `PlayTimerService` - 46 edges
4. `StoreService` - 43 edges
5. `Player` - 40 edges
6. `PlayerStats` - 38 edges
7. `SoundFx` - 35 edges
8. `OnlineClient` - 34 edges
9. `DeviceStorage` - 34 edges
10. `GameVariant` - 33 edges

## Surprising Connections (you probably didn't know these)
- `MorrisSearchPosition` --references--> `MorrisState`  [EXTRACTED]
  src/app/game/morris-engine.ts → src/app/game/morris.types.ts
- `AppliedMove` --references--> `CellValue`  [EXTRACTED]
  src/app/game/dooz-engine.ts → src/app/game/dooz.types.ts
- `createPreviewMorrisState()` --calls--> `createInitialMorrisState()`  [EXTRACTED]
  src/app/app.ts → src/app/game/morris-engine.ts
- `App` --references--> `CellValue`  [EXTRACTED]
  src/app/app.ts → src/app/game/dooz.types.ts
- `App` --references--> `WinResult`  [EXTRACTED]
  src/app/app.ts → src/app/game/dooz.types.ts

## Import Cycles
- None detected.

## Communities (79 total, 30 thin omitted)

### Community 0 - "bot-personalities.ts"
Cohesion: 0.17
Nodes (28): BotDefinition, personalityMorris(), personalityMove(), win(), SEARCH_BY_BOT, AppliedMove, applyMove(), checkWinner() (+20 more)

### Community 2 - "morris-engine.ts"
Cohesion: 0.10
Nodes (36): createPreviewMorrisState(), CoachReview, reviewMorris(), ADJACENCY_NINE, ADJACENCY_TWELVE, applyDecision(), applyMorrisMove(), applyMorrisPlace() (+28 more)

### Community 3 - "NPM Runtime Dependencies"
Cohesion: 0.06
Nodes (43): dependencies, @angular/cdk@^21.0.0, @angular/compiler@^21.0.0, @angular/core@^21.0.0, @angular/forms@^21.0.0, @angular/material@^21.0.0, @angular/platform-server@^21.0.0, @capacitor/android@^8.6.3 (+35 more)

### Community 4 - "device-storage.ts"
Cohesion: 0.15
Nodes (16): @capacitor/preferences@^8.0.0, @capacitor/preferences, AppLogEntry, FILE_PATH_BY_GROUP, FILE_STORAGE, FileStoragePlugin, GROUP_KEYS, GROUPS (+8 more)

### Community 5 - "store.service.ts"
Cohesion: 0.05
Nodes (35): BotId, BOTS, getBotById(), VariantEvolution, GameVariant, ECONOMY_CONFIG, EconomyConfigShape, StarRating (+27 more)

### Community 6 - "Android LAN Framing & Unit Tests"
Cohesion: 0.11
Nodes (4): ExampleInstrumentedTest, LanFrames, ExampleUnitTest, LanFramesTest

### Community 7 - "NPM DevDependencies & Tooling"
Cohesion: 0.07
Nodes (28): config, devDependencies, @angular/build@^21.0.0, @angular/cli@^21.0.0, @angular/compiler-cli@^21.0.0, @capacitor/cli@^8.0.0, cross-env@^10.1.0, jsdom@^27.0.0 (+20 more)

### Community 9 - "com.getcapacitor.PluginCall"
Cohesion: 0.14
Nodes (5): DoozBillingPlugin, Action, OFFER, PURCHASE, RESTORE

### Community 10 - "PlayerStats"
Cohesion: 0.06
Nodes (26): ColorSwatch, CURATED_COLOR_SWATCHES, getDefaultPieceHex(), hexToRgb(), hexToRgba(), mixHex(), normalizeHex(), ColorPalettePicker (+18 more)

### Community 11 - "RoomCoordinator"
Cohesion: 0.18
Nodes (8): createEmptyBoard(), generateRoomCode(), randomHex(), RoomCoordinator, RoomIdentityStore, sanitizePlayerName(), sanitizeRoomCode(), sendJson()

### Community 14 - ".findWifiLink"
Cohesion: 0.15
Nodes (3): LanAddresses, WifiLink, LanAddressesTest

### Community 15 - "avatar.ts"
Cohesion: 0.15
Nodes (19): BUILT_IN_PORTRAITS, BuiltInAvatar, CARTOON_AVATARS, cartoonAvatarUrl(), gravatarUrl(), hashGravatarEmail(), isSafeCustomAvatarDataUrl(), LEGACY_CARTOON_AVATARS (+11 more)

### Community 17 - "twelve-billing.ts"
Cohesion: 0.13
Nodes (7): NATIVE_TWELVE_BILLING, Operation, plugin, native, TwelveBilling, TwelveBillingPlugin, TwelveStoreStatus

### Community 18 - "app.config.ts"
Cohesion: 0.14
Nodes (7): @capacitor/core, TestSocket, challengeCode(), ShareCard, onlineSocketUrl(), RuntimeConfig, serverOrigin()

### Community 19 - "Express SSR & WebSocket Server"
Cohesion: 0.16
Nodes (11): rooms, server, settings, origin(), publicRuntimeSettings(), angularApp, app, browserDistFolder (+3 more)

### Community 20 - "SoundFx WebAudio Synthesizer"
Cohesion: 0.10
Nodes (9): ImpactProfile, IMPACTS, PIECE_SOUNDS, PieceSound, renderImpact(), MUSIC_PATHS, MusicTrack, Note (+1 more)

### Community 22 - "room-coordinator.ts"
Cohesion: 0.18
Nodes (24): BoardRule, CellValue, GameMode, Player, QuickEmoteId, ScoreBoard, TurnTimeLimit, WinResult (+16 more)

### Community 23 - "NPM Scripts & Workflows"
Cohesion: 0.13
Nodes (15): scripts, android:init, android:open, android:sync, build, build:mobile, dev, lint (+7 more)

### Community 24 - "build-mobile.mjs"
Cohesion: 0.15
Nodes (8): build, envFile, root, settings, compile, online, root, { webPort }

### Community 25 - "coin.service.ts"
Cohesion: 0.12
Nodes (8): CloudSyncAdapter, CoinPackBillingAdapter, CoinTransaction, CoinWalletState, daysBetweenIso(), fnv1aHex(), RewardedAdAdapter, calculateLegacyRetroactiveCoins()

### Community 26 - "TypeScript Compiler Config"
Cohesion: 0.14
Nodes (13): compilerOptions, allowJs, esModuleInterop, module, moduleResolution, noEmitOnError, outDir, rootDir (+5 more)

### Community 27 - "ESLint Configuration"
Cohesion: 0.17
Nodes (10): angular, {defineConfig}, eslint, tseslint, angular-eslint@21.1.0, eslint@^9.39.1, typescript-eslint@8.47.0, angular-eslint (+2 more)

### Community 29 - "Angular SSR Config & Routes"
Cohesion: 0.16
Nodes (11): @angular/platform-browser@^21.0.0, @angular/router@^21.0.0, @angular/ssr@^21.0.0, @angular/platform-browser, @angular/router, @angular/ssr, appConfig, config (+3 more)

### Community 30 - "Project Source ZIP Allowlist Exporter"
Cohesion: 0.24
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
Cohesion: 0.22
Nodes (3): CoinService, emptyWallet(), signWalletState()

### Community 40 - "avatar-pack-100.ts"
Cohesion: 0.12
Nodes (17): AVATAR_ERA_FILTERS, AVATAR_PACK_100, ERAS, Figure, FIGURES, LEGACY_PACK_IDS, PACK_AVATAR_IDS, PACK_BY_ID (+9 more)

### Community 41 - "server-rivalries.ts"
Cohesion: 0.18
Nodes (6): output, tracks, GuestIdentity, Journal, Meeting, Rivalry

### Community 43 - "Angular Lint & Test Architects"
Cohesion: 0.29
Nodes (7): architect, lint, test, builder, options, lintFilePatterns, builder

### Community 46 - "Angular App Project Metadata"
Cohesion: 0.33
Nodes (6): prefix, projectType, root, schematics, sourceRoot, app

### Community 54 - "StoreItem"
Cohesion: 0.12
Nodes (5): CartoonAvatar, ItemCategory, ItemTier, StoreItem, StorePanel

### Community 55 - "LanSession"
Cohesion: 0.19
Nodes (4): LanPlugin, LanSession, ClientWsMessage, OnlineRoomManager

### Community 57 - "dooz.types.ts"
Cohesion: 0.17
Nodes (15): BoardColorTokens, STAGE_ENV_CONFIG, StageEnvironmentConfig, DoozPieceSvg, BoardTheme, ColorMode, ENVIRONMENT_THEMES, GameState (+7 more)

### Community 58 - "PlayTimerService"
Cohesion: 0.12
Nodes (5): clampMinutes(), defaultSettings(), emptySessionStats(), hashPin(), PlayTimerService

### Community 59 - "lan-session.spec.ts"
Cohesion: 0.16
Nodes (3): Event, LocalTestTransport, pairedSessions()

### Community 60 - "PlayTimerModal"
Cohesion: 0.16
Nodes (4): TimerBackgroundBehavior, TimerEndBehavior, PlayTimerModal, PlayTimerSettings

### Community 68 - "@angular/common"
Cohesion: 0.12
Nodes (6): @angular/common@^21.0.0, @angular/common, NativePlayTimerNotify, PLAY_TIMER_NOTIFY_PLUGIN, PlayTimerNotifier, PlayTimerNotifyPlugin

### Community 69 - "online-client.ts"
Cohesion: 0.13
Nodes (14): bytes(), checkLanStatus(), lanAvailable(), LanNetworkStatus, LanSettingsTarget, LocalEndpoint, LocalInvite, openLanSettings() (+6 more)

### Community 70 - "play-timer.spec.ts"
Cohesion: 0.12
Nodes (4): createClock(), FakeNotifier, MemoryStorage, setup()

### Community 71 - "PlayTimerNotifyPlugin.java"
Cohesion: 0.09
Nodes (3): PlayTimerNotifyPlugin, PlayTimerNotifyReceiver, DoozBillingPlugin

### Community 72 - "item-catalog.ts"
Cohesion: 0.15
Nodes (7): builtInAvatarDetails(), AVATAR_ERA_LABELS, ItemCatalog, ItemPaletteSpec, PACK_STARTER_AVATARS, STORE_ITEMS, UnlockCondition

### Community 76 - "@angular/core"
Cohesion: 0.12
Nodes (19): @angular/core, @angular/forms, QaActionId, HISTORY_ERAS, HistoryEra, VARIANT_EVOLUTION, EnvironmentOption, QuickEmote (+11 more)

### Community 77 - "app.ts"
Cohesion: 0.09
Nodes (17): ASSIST_WARNING_KEYS, AssistAction, HomeTab, MorrisLesson, CameraPreset, DoozHistoryPanel, MorrisAiDecision, MorrisEdge (+9 more)

### Community 80 - "online-server.test.mjs"
Cohesion: 0.20
Nodes (3): ws@^8.23.0, ws, nextMessage()

## Knowledge Gaps
- **3 isolated node(s):** `OFFER`, `PURCHASE`, `RESTORE`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 439 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **30 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `App` connect `App` to `parseLanInvite`, `morris-engine.ts`, `online-client.ts`, `store.service.ts`, `PlayerStats`, `RoundRecord`, `app.ts`, `avatar.ts`, `.onWindowKeyDown`, `.resetRoundState`, `.startGame`, `StoreItem`, `room-coordinator.ts`, `.onNativeBack`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.099) - this node is a cross-community bridge._
- **What connects `OFFER`, `PURCHASE`, `RESTORE` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `morris-engine.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09872241579558652 - nodes in this community are weakly interconnected._
- **Why does `@angular/core` connect `@angular/core` to `bot-personalities.ts`, `NPM Runtime Dependencies`, `device-storage.ts`, `store.service.ts`, `online-client.ts`, `@angular/common`, `item-catalog.ts`, `PlayerStats`, `app.ts`, `avatar.ts`, `twelve-billing.ts`, `app.config.ts`, `SoundFx WebAudio Synthesizer`, `room-coordinator.ts`, `coin.service.ts`, `Angular SSR Config & Routes`, `dooz.types.ts`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **Should `NPM Runtime Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06448202959830866 - nodes in this community are weakly interconnected._
- **Why does `PlayTimerService` connect `PlayTimerService` to `OnlineClient`, `@angular/core`, `app.ts`, `room-coordinator.ts`, `dooz.types.ts`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Should `store.service.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.051756785188302123 - nodes in this community are weakly interconnected._