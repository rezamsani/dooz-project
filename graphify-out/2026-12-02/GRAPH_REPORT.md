# Graph Report - dooz-project  (2026-12-02)

## Corpus Check
- 124 files · ~118,789 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 22 file(s) not represented in the graph (top: .xml 12, (none) 4, .properties 2)

## Summary
- 1492 nodes · 3675 edges · 85 communities (53 shown, 32 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 37 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1166f39b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- dooz-engine.ts
- OnlineClient
- lan-session.spec.ts
- NPM Runtime Dependencies
- device-storage.ts
- StoreService
- Android LAN Framing & Unit Tests
- NPM DevDependencies & Tooling
- App
- com.getcapacitor.PluginCall
- PlayerStats
- RoomCoordinator
- StoreItem
- LanTransportPlugin
- .findWifiLink
- store.service.ts
- I18n
- app.config.ts
- server.ts
- SoundFx WebAudio Synthesizer
- app.ts
- NPM Scripts & Workflows
- build-mobile.mjs
- coin.service.ts
- TypeScript Compiler Config
- ESLint Configuration
- Angular SSR Config & Routes
- Project Source ZIP Allowlist Exporter
- Angular Serve & Proxy Targets
- DoozAdsPlugin.java
- Dooz 2D 3x3 Board Component
- Angular Workspace Root Config
- Angular Build Configurations
- Angular SSR Build Options
- Capacitor Mobile Build Budget
- Project Settings & Env Overrides
- CoinService
- avatar.ts
- server-rivalries.ts
- ChoiceSheet Bottom-Sheet UI
- Angular Lint & Test Architects
- Three.js 3D Stage Component
- MainActivity.java
- Angular App Project Metadata
- DeviceStorage
- RivalryStore Atomic Persistence
- app.spec.ts
- coach-review.ts
- PlayerJourney
- LanSession
- ProfilePanel
- dooz.types.ts
- PlayTimerService
- morris-engine.ts
- PlayTimerModal
- TestSocket
- play-timer.service.ts
- dooz-history-panel.ts
- online-client.ts
- play-timer.spec.ts
- PlayTimerNotifyPlugin.java
- DailyChallenge
- MorrisBoard
- GameVariant
- RoundRecord
- @angular/core
- ColorPalettePicker
- GameMode
- store-panel.ts
- online-server.test.mjs
- player-score.ts
- AppModals
- @capacitor/cli
- parseLanInvite

## God Nodes (most connected - your core abstractions)
1. `App` - 131 edges
2. `@angular/core` - 55 edges
3. `PlayTimerService` - 47 edges
4. `StoreService` - 41 edges
5. `Player` - 40 edges
6. `PlayerStats` - 37 edges
7. `SoundFx` - 35 edges
8. `DeviceStorage` - 34 edges
9. `OnlineClient` - 34 edges
10. `GameVariant` - 33 edges

## Surprising Connections (you probably didn't know these)
- `VariantEvolution` --references--> `GameVariant`  [EXTRACTED]
  src/app/game/dooz-history-panel.ts → src/app/game/dooz.types.ts
- `createPreviewMorrisState()` --calls--> `createInitialMorrisState()`  [EXTRACTED]
  src/app/app.ts → src/app/game/morris-engine.ts
- `HistoryEra` --references--> `DoozIconName`  [EXTRACTED]
  src/app/game/dooz-history-panel.ts → src/app/ui/dooz-icon.ts
- `DoozBenefit` --references--> `DoozIconName`  [EXTRACTED]
  src/app/game/dooz-history-panel.ts → src/app/ui/dooz-icon.ts
- `LanSession` --references--> `RoomCoordinator`  [EXTRACTED]
  src/app/game/lan-session.ts → src/app/game/room-coordinator.ts

## Import Cycles
- None detected.

## Communities (85 total, 32 thin omitted)

### Community 0 - "dooz-engine.ts"
Cohesion: 0.21
Nodes (24): personalityMove(), win(), applyMove(), checkWinner(), chooseAiMove(), evaluateBoardHeuristic(), findImmediateWinningMove(), getAvailableCells() (+16 more)

### Community 2 - "lan-session.spec.ts"
Cohesion: 0.16
Nodes (3): Event, LocalTestTransport, pairedSessions()

### Community 3 - "NPM Runtime Dependencies"
Cohesion: 0.06
Nodes (43): dependencies, @angular/cdk@^21.0.0, @angular/common@^21.0.0, @angular/compiler@^21.0.0, @angular/core@^21.0.0, @angular/forms@^21.0.0, @angular/material@^21.0.0, @angular/platform-server@^21.0.0 (+35 more)

### Community 4 - "device-storage.ts"
Cohesion: 0.14
Nodes (15): @capacitor/preferences, AppLogEntry, FILE_PATH_BY_GROUP, FILE_STORAGE, FileStoragePlugin, GROUP_KEYS, GROUPS, KEY_TO_GROUP (+7 more)

### Community 5 - "StoreService"
Cohesion: 0.13
Nodes (6): fnv1aHex(), hashQaPass(), initialStoreState(), signLegacyStoreState(), signStoreState(), StoreService

### Community 6 - "Android LAN Framing & Unit Tests"
Cohesion: 0.11
Nodes (4): ExampleInstrumentedTest, LanFrames, ExampleUnitTest, LanFramesTest

### Community 7 - "NPM DevDependencies & Tooling"
Cohesion: 0.08
Nodes (25): devDependencies, @angular/build@^21.0.0, @angular/cli@^21.0.0, @angular/compiler-cli@^21.0.0, cross-env@^10.1.0, jsdom@^27.0.0, postcss@^8.5.3, tailwindcss@^4.1.12 (+17 more)

### Community 8 - "App"
Cohesion: 0.06
Nodes (3): App, CameraPreset, ChoiceOption

### Community 9 - "com.getcapacitor.PluginCall"
Cohesion: 0.12
Nodes (5): DoozBillingPlugin, Action, OFFER, PURCHASE, RESTORE

### Community 10 - "PlayerStats"
Cohesion: 0.13
Nodes (3): AiStarterMode, EnvironmentTheme, PlayerStats

### Community 11 - "RoomCoordinator"
Cohesion: 0.21
Nodes (5): createEmptyBoard(), RoomCoordinator, RoomIdentityStore, sanitizePlayerName(), sendJson()

### Community 12 - "StoreItem"
Cohesion: 0.09
Nodes (11): builtInAvatarDetails(), CartoonAvatar, ItemCategory, ItemTier, ItemCatalog, ItemPaletteSpec, PACK_STARTER_AVATARS, STORE_ITEMS (+3 more)

### Community 15 - "store.service.ts"
Cohesion: 0.18
Nodes (16): BOTS, SEARCH_BY_BOT, ECONOMY_CONFIG, StarRating, BADGES, DailyResult, BotWinRewardResult, calculateBotWinReward() (+8 more)

### Community 18 - "app.config.ts"
Cohesion: 0.16
Nodes (8): @capacitor/share@^8.0.0, @capacitor/core, @capacitor/share, challengeCode(), ShareCard, onlineSocketUrl(), RuntimeConfig, serverOrigin()

### Community 19 - "server.ts"
Cohesion: 0.16
Nodes (11): rooms, server, settings, origin(), publicRuntimeSettings(), angularApp, app, browserDistFolder (+3 more)

### Community 20 - "SoundFx WebAudio Synthesizer"
Cohesion: 0.10
Nodes (9): ImpactProfile, IMPACTS, PIECE_SOUNDS, PieceSound, renderImpact(), MUSIC_PATHS, MusicTrack, Note (+1 more)

### Community 22 - "app.ts"
Cohesion: 0.07
Nodes (44): ASSIST_WARNING_KEYS, AssistAction, createPreviewMorrisState(), HomeTab, PlayerAvatar, MorrisLesson, AppliedMove, DoozHistoryPanel (+36 more)

### Community 23 - "NPM Scripts & Workflows"
Cohesion: 0.13
Nodes (15): scripts, android:init, android:open, android:sync, build, build:mobile, dev, lint (+7 more)

### Community 24 - "build-mobile.mjs"
Cohesion: 0.15
Nodes (8): build, envFile, root, settings, compile, online, root, { webPort }

### Community 25 - "coin.service.ts"
Cohesion: 0.12
Nodes (7): @angular/common, CloudSyncAdapter, CoinPackBillingAdapter, CoinTransaction, CoinWalletState, RewardedAdAdapter, PlayerDashboard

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

### Community 32 - "DoozAdsPlugin.java"
Cohesion: 0.10
Nodes (3): DoozAdsPlugin, AdiveryListener, AdiveryAdListener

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
Cohesion: 0.17
Nodes (6): CoinService, daysBetweenIso(), emptyWallet(), fnv1aHex(), signWalletState(), calculateLegacyRetroactiveCoins()

### Community 40 - "avatar.ts"
Cohesion: 0.07
Nodes (35): BUILT_IN_PORTRAITS, BuiltInAvatar, CARTOON_AVATARS, cartoonAvatarUrl(), gravatarUrl(), hashGravatarEmail(), isSafeCustomAvatarDataUrl(), LEGACY_CARTOON_AVATARS (+27 more)

### Community 41 - "server-rivalries.ts"
Cohesion: 0.18
Nodes (6): output, tracks, GuestIdentity, Journal, Meeting, Rivalry

### Community 43 - "Angular Lint & Test Architects"
Cohesion: 0.29
Nodes (7): architect, lint, test, builder, options, lintFilePatterns, builder

### Community 46 - "Angular App Project Metadata"
Cohesion: 0.33
Nodes (6): prefix, projectType, root, schematics, sourceRoot, app

### Community 51 - "app.spec.ts"
Cohesion: 0.13
Nodes (7): NATIVE_TWELVE_BILLING, Operation, plugin, native, TwelveBilling, TwelveBillingPlugin, TwelveStoreStatus

### Community 52 - "coach-review.ts"
Cohesion: 0.25
Nodes (9): personalityMorris(), CoachReview, reviewMorris(), applyDecision(), chooseMorrisAiDecision(), chooseMorrisBySearch(), evaluateMorrisBoard(), orderedMorrisPositions() (+1 more)

### Community 55 - "LanSession"
Cohesion: 0.19
Nodes (4): LanPlugin, LanSession, ClientWsMessage, OnlineRoomManager

### Community 57 - "dooz.types.ts"
Cohesion: 0.16
Nodes (21): BoardColorTokens, ColorSwatch, getDefaultPieceHex(), hexToRgb(), hexToRgba(), mixHex(), normalizeHex(), PieceShades (+13 more)

### Community 58 - "PlayTimerService"
Cohesion: 0.11
Nodes (5): clampMinutes(), defaultSettings(), emptySessionStats(), hashPin(), PlayTimerService

### Community 59 - "morris-engine.ts"
Cohesion: 0.12
Nodes (28): BotDefinition, Difficulty, ADJACENCY_NINE, ADJACENCY_TWELVE, applyMorrisMove(), applyMorrisPlace(), applyMorrisRemove(), canPlayerFly() (+20 more)

### Community 67 - "play-timer.service.ts"
Cohesion: 0.08
Nodes (15): PLAY_TIMER_CONFIG, PlayTimerConfigShape, PlayTimerPreset, TimerBackgroundBehavior, TimerEndBehavior, NativePlayTimerNotify, PLAY_TIMER_NOTIFY_PLUGIN, PlayTimerNotifier (+7 more)

### Community 68 - "dooz-history-panel.ts"
Cohesion: 0.24
Nodes (9): DOOZ_BENEFITS, DoozBenefit, HISTORY_ERAS, HistoryEra, VARIANT_EVOLUTION, VariantEvolution, EnvironmentOption, QuickEmote (+1 more)

### Community 69 - "online-client.ts"
Cohesion: 0.12
Nodes (15): bytes(), checkLanStatus(), lanAvailable(), LanNetworkStatus, LanSettingsTarget, LocalEndpoint, LocalInvite, openLanSettings() (+7 more)

### Community 70 - "play-timer.spec.ts"
Cohesion: 0.12
Nodes (4): createClock(), FakeNotifier, MemoryStorage, setup()

### Community 71 - "PlayTimerNotifyPlugin.java"
Cohesion: 0.10
Nodes (3): PlayTimerNotifyPlugin, PlayTimerNotifyReceiver, DoozBillingPlugin

### Community 74 - "GameVariant"
Cohesion: 0.15
Nodes (11): BotId, getBotById(), GameVariant, EconomyConfigShape, BotRoster, JourneyPanel, Journey, calculateTotalPoolByMode() (+3 more)

### Community 76 - "@angular/core"
Cohesion: 0.23
Nodes (10): @angular/core, @angular/forms, QaActionId, CURATED_COLOR_SWATCHES, PaletteTarget, Language, TITLES, TranslatePipe (+2 more)

### Community 79 - "store-panel.ts"
Cohesion: 0.11
Nodes (7): AdiveryAds, AdiveryPlugin, plugin, RewardedAdStatus, TIMER_CLOCK, AdSlotComponent, AdSlotVariant

### Community 80 - "online-server.test.mjs"
Cohesion: 0.20
Nodes (3): ws@^8.23.0, ws, nextMessage()

### Community 81 - "player-score.ts"
Cohesion: 0.22
Nodes (9): ViewMode, COINS_PER_ROUND, count(), emptyRecord(), MatchOutcome, MatchResult, PlayerRecord, restoreRecord() (+1 more)

### Community 84 - "@capacitor/cli"
Cohesion: 0.50
Nodes (3): config, @capacitor/cli@^8.0.0, @capacitor/cli

## Knowledge Gaps
- **3 isolated node(s):** `OFFER`, `PURCHASE`, `RESTORE`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 459 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `App` connect `App` to `online-client.ts`, `GameVariant`, `RoundRecord`, `PlayerStats`, `StoreItem`, `GameMode`, `store-panel.ts`, `.onNativeBack`, `player-score.ts`, `.startGame`, `.resetRoundState`, `app.ts`, `parseLanInvite`, `morris-engine.ts`, `.onNativeBack`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.119) - this node is a cross-community bridge._
- **What connects `OFFER`, `PURCHASE`, `RESTORE` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `NPM Runtime Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06342494714587738 - nodes in this community are weakly interconnected._
- **Why does `@angular/core` connect `@angular/core` to `dooz-engine.ts`, `NPM Runtime Dependencies`, `device-storage.ts`, `StoreItem`, `store.service.ts`, `app.config.ts`, `SoundFx WebAudio Synthesizer`, `app.ts`, `coin.service.ts`, `Angular SSR Config & Routes`, `avatar.ts`, `app.spec.ts`, `coach-review.ts`, `dooz.types.ts`, `play-timer.service.ts`, `dooz-history-panel.ts`, `online-client.ts`, `store-panel.ts`, `player-score.ts`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **Should `device-storage.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `PlayTimerService` connect `PlayTimerService` to `play-timer.service.ts`, `@angular/core`, `app.ts`, `store-panel.ts`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Should `StoreService` be split into smaller, more focused modules?**
  _Cohesion score 0.1310483870967742 - nodes in this community are weakly interconnected._