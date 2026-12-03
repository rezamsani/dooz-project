# Graph Report - dooz-project  (2026-12-03)

## Corpus Check
- 128 files · ~127,238 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 28 file(s) not represented in the graph (top: .xml 13, (none) 4, .bin 4)

## Summary
- 1589 nodes · 3926 edges · 86 communities (51 shown, 35 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 38 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `61b99f6d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- morris-engine.ts
- OnlineClient
- device-storage.ts
- NPM Runtime Dependencies
- DeviceStorage
- StoreService
- Android LAN Framing & Unit Tests
- NPM DevDependencies & Tooling
- App
- com.getcapacitor.PluginCall
- PlayerStats
- RoomCoordinator
- player-stats.ts
- LanTransportPlugin
- .findWifiLink
- dooz-engine.ts
- item-catalog.ts
- play-timer.service.ts
- server.ts
- SoundFx WebAudio Synthesizer
- .resetRoundState
- room-coordinator.ts
- NPM Scripts & Workflows
- build-mobile.mjs
- PlayTimerModal
- TypeScript Compiler Config
- ESLint Configuration
- app.config.ts
- Project Source ZIP Allowlist Exporter
- Angular Serve & Proxy Targets
- DoozAdsPlugin
- RoundRecord
- Angular Workspace Root Config
- Angular Build Configurations
- Angular SSR Build Options
- Capacitor Mobile Build Budget
- Project Settings & Env Overrides
- CoinService
- avatar.ts
- DoozBoard
- ChoiceSheet Bottom-Sheet UI
- Angular Lint & Test Architects
- morris-endgame.ts
- MainActivity.java
- Angular App Project Metadata
- iran-portrait.ts
- RivalryStore Atomic Persistence
- app.spec.ts
- generate-morris-endgames.mjs
- I18n
- LanSession
- ProfilePanel
- dooz.types.ts
- PlayTimerService
- ColorPalettePicker
- lan-session.spec.ts
- DailyChallenge
- server-rivalries.ts
- dooz-history-panel.ts
- online-client.ts
- MemoryStorage
- PlayTimerNotifyPlugin.java
- dooz-physical-board.ts
- ref_node_fs
- PlayerJourney
- PlayTimerNotifier
- @angular/core
- CloudSyncAdapter
- RewardedAdAdapter
- PlayTimerNotifyPlugin
- online-server.test.mjs
- MorrisBoard
- app.ts
- .verifyParentPin
- @capacitor/cli
- GameMode

## God Nodes (most connected - your core abstractions)
1. `App` - 136 edges
2. `@angular/core` - 56 edges
3. `PlayTimerService` - 47 edges
4. `Player` - 43 edges
5. `StoreService` - 40 edges
6. `GameVariant` - 39 edges
7. `PlayerStats` - 37 edges
8. `SoundFx` - 35 edges
9. `DeviceStorage` - 34 edges
10. `OnlineClient` - 34 edges

## Surprising Connections (you probably didn't know these)
- `MorrisSearchLimits` --references--> `MorrisState`  [EXTRACTED]
  src/app/game/morris-engine.ts → src/app/game/morris.types.ts
- `MorrisSearchPosition` --references--> `MorrisState`  [EXTRACTED]
  src/app/game/morris-engine.ts → src/app/game/morris.types.ts
- `InfiniteSearch` --references--> `Player`  [EXTRACTED]
  src/app/game/dooz-engine.ts → src/app/game/dooz.types.ts
- `VariantEvolution` --references--> `GameVariant`  [EXTRACTED]
  src/app/game/dooz-history-panel.ts → src/app/game/dooz.types.ts
- `AppliedMove` --references--> `CellValue`  [EXTRACTED]
  src/app/game/dooz-engine.ts → src/app/game/dooz.types.ts

## Import Cycles
- None detected.

## Communities (86 total, 35 thin omitted)

### Community 0 - "morris-engine.ts"
Cohesion: 0.08
Nodes (40): createPreviewMorrisState(), CoachReview, reviewMorris(), ADJACENCY_NINE, ADJACENCY_TWELVE, applyDecision(), applyMorrisMove(), applyMorrisPlace() (+32 more)

### Community 2 - "device-storage.ts"
Cohesion: 0.14
Nodes (16): @capacitor/preferences, AppLogEntry, FILE_PATH_BY_GROUP, FILE_STORAGE, FileStoragePlugin, GROUP_KEYS, GROUPS, isMissingFileError() (+8 more)

### Community 3 - "NPM Runtime Dependencies"
Cohesion: 0.06
Nodes (46): dependencies, @angular/cdk@^21.0.0, @angular/common@^21.0.0, @angular/compiler@^21.0.0, @angular/core@^21.0.0, @angular/forms@^21.0.0, @angular/material@^21.0.0, @angular/platform-server@^21.0.0 (+38 more)

### Community 5 - "StoreService"
Cohesion: 0.06
Nodes (28): RETIRED_AVATAR_ITEM_IDS, BotId, getBotById(), ECONOMY_CONFIG, EconomyConfigShape, StarRating, BotRoster, Journey (+20 more)

### Community 6 - "Android LAN Framing & Unit Tests"
Cohesion: 0.11
Nodes (4): ExampleInstrumentedTest, LanFrames, ExampleUnitTest, LanFramesTest

### Community 7 - "NPM DevDependencies & Tooling"
Cohesion: 0.09
Nodes (23): devDependencies, @angular/build@^21.0.0, @angular/cli@^21.0.0, @angular/compiler-cli@^21.0.0, cross-env@^10.1.0, jsdom@^27.0.0, postcss@^8.5.3, tailwindcss@^4.1.12 (+15 more)

### Community 9 - "com.getcapacitor.PluginCall"
Cohesion: 0.16
Nodes (5): DoozBillingPlugin, Action, OFFER, PURCHASE, RESTORE

### Community 10 - "PlayerStats"
Cohesion: 0.13
Nodes (3): AiStarterMode, EnvironmentTheme, PlayerStats

### Community 11 - "RoomCoordinator"
Cohesion: 0.18
Nodes (8): createEmptyBoard(), generateRoomCode(), randomHex(), RoomCoordinator, RoomIdentityStore, sanitizePlayerName(), sanitizeRoomCode(), sendJson()

### Community 12 - "player-stats.ts"
Cohesion: 0.19
Nodes (10): ViewMode, DailyResult, COINS_PER_ROUND, count(), emptyRecord(), MatchOutcome, MatchResult, PlayerRecord (+2 more)

### Community 14 - ".findWifiLink"
Cohesion: 0.15
Nodes (3): LanAddresses, WifiLink, LanAddressesTest

### Community 15 - "dooz-engine.ts"
Cohesion: 0.19
Nodes (26): personalityMove(), win(), AppliedMove, applyMove(), checkWinner(), chooseAiMove(), chooseInfiniteBySearch(), encodeQueue() (+18 more)

### Community 17 - "item-catalog.ts"
Cohesion: 0.10
Nodes (10): ItemCategory, ItemTier, AVATAR_DETAILS, ItemCatalog, ItemPaletteSpec, STARTER_AVATAR_ITEMS, STORE_ITEMS, StoreItem (+2 more)

### Community 18 - "play-timer.service.ts"
Cohesion: 0.14
Nodes (16): @angular/common, PLAY_TIMER_CONFIG, PlayTimerConfigShape, PlayTimerPreset, TimerBackgroundBehavior, TimerEndBehavior, NativePlayTimerNotify, PLAY_TIMER_NOTIFY_PLUGIN (+8 more)

### Community 19 - "server.ts"
Cohesion: 0.14
Nodes (12): rooms, server, settings, origin(), publicRuntimeSettings(), angularApp, app, browserDistFolder (+4 more)

### Community 20 - "SoundFx WebAudio Synthesizer"
Cohesion: 0.10
Nodes (9): ImpactProfile, IMPACTS, PIECE_SOUNDS, PieceSound, renderImpact(), MUSIC_PATHS, MusicTrack, Note (+1 more)

### Community 22 - "room-coordinator.ts"
Cohesion: 0.16
Nodes (28): PlayerAvatar, BoardRule, CellValue, GameState, GameVariant, MoveSnapshot, PIECE_STYLES, PieceStyleOption (+20 more)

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

### Community 29 - "app.config.ts"
Cohesion: 0.13
Nodes (14): @angular/platform-browser@^21.0.0, @angular/router@^21.0.0, @angular/ssr@^21.0.0, @angular/platform-browser, @angular/router, @angular/ssr, appConfig, config (+6 more)

### Community 30 - "Project Source ZIP Allowlist Exporter"
Cohesion: 0.27
Nodes (8): ALLOWED_DIRS, ALLOWED_ROOT_FILES, buildZipBuffer(), collectSafeFiles(), crc32(), CRC_TABLE, createProjectZipArchive(), ZipEntry

### Community 31 - "Angular Serve & Proxy Targets"
Cohesion: 0.20
Nodes (10): serve, production, proxyConfig, budgets, buildTarget, outputHashing, builder, configurations (+2 more)

### Community 32 - "DoozAdsPlugin"
Cohesion: 0.08
Nodes (4): DoozAdsPlugin, AdiveryListener, AdiveryAdListener, AdiveryListener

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
Cohesion: 0.14
Nodes (9): CoinPackBillingAdapter, CoinService, CoinTransaction, CoinWalletState, daysBetweenIso(), emptyWallet(), fnv1aHex(), signWalletState() (+1 more)

### Community 40 - "avatar.ts"
Cohesion: 0.15
Nodes (15): AVATAR_IDS, CARTOON_AVATARS, CartoonAvatar, cartoonAvatarUrl(), gravatarUrl(), hashGravatarEmail(), isSafeCustomAvatarDataUrl(), MAX_CUSTOM_AVATAR_BYTES (+7 more)

### Community 43 - "Angular Lint & Test Architects"
Cohesion: 0.29
Nodes (7): architect, lint, test, builder, options, lintFilePatterns, builder

### Community 44 - "morris-endgame.ts"
Cohesion: 0.21
Nodes (17): BotDefinition, BOTS, personalityMorris(), preparePersonalityMorris(), SEARCH_BY_BOT, usesMorrisEndgame(), Difficulty, chooseMorrisEndgame() (+9 more)

### Community 46 - "Angular App Project Metadata"
Cohesion: 0.33
Nodes (6): prefix, projectType, root, schematics, sourceRoot, app

### Community 47 - "iran-portrait.ts"
Cohesion: 0.16
Nodes (13): epicPortraitUrl(), RIVAL_HEADWEAR, CACHE, ERA_MARKS, FIGURE_MARKS, HAIRS, Headwear, HEADWEAR (+5 more)

### Community 51 - "app.spec.ts"
Cohesion: 0.05
Nodes (17): @capacitor/core@^8.6.3, @capacitor/core, AdiveryAds, AdiveryPlugin, plugin, RewardedAdStatus, TestSocket, NATIVE_TWELVE_BILLING (+9 more)

### Community 52 - "generate-morris-endgames.mjs"
Cohesion: 0.14
Nodes (13): typescript@~5.9.2, typescript, {
  applyDecision, createInitialMorrisState, generateLegalDecisions, getMorrisAdjacency, getMorrisMills,
}, assetDir, better(), { chooseMorrisEndgame, morrisEndgameValue }, {
  getMorrisEndgameIndex, MORRIS_TRIPLE_COUNT: width, morrisEndgameAsset, morrisTripleRank,
}, loadGameModule() (+5 more)

### Community 55 - "LanSession"
Cohesion: 0.22
Nodes (3): LanPlugin, LanSession, ClientWsMessage

### Community 57 - "dooz.types.ts"
Cohesion: 0.12
Nodes (29): BoardColorTokens, ColorSwatch, CURATED_COLOR_SWATCHES, getDefaultPieceHex(), hexToRgb(), hexToRgba(), mixHex(), normalizeHex() (+21 more)

### Community 58 - "PlayTimerService"
Cohesion: 0.13
Nodes (3): clampMinutes(), defaultSettings(), PlayTimerService

### Community 60 - "lan-session.spec.ts"
Cohesion: 0.16
Nodes (3): Event, LocalTestTransport, pairedSessions()

### Community 67 - "server-rivalries.ts"
Cohesion: 0.33
Nodes (4): GuestIdentity, Journal, Meeting, Rivalry

### Community 68 - "dooz-history-panel.ts"
Cohesion: 0.14
Nodes (11): DOOZ_BENEFITS, DoozBenefit, DoozHistoryPanel, HISTORY_ERAS, HistoryEra, VARIANT_EVOLUTION, VariantEvolution, EnvironmentOption (+3 more)

### Community 69 - "online-client.ts"
Cohesion: 0.11
Nodes (15): bytes(), checkLanStatus(), lanAvailable(), LanNetworkStatus, LanSettingsTarget, LocalEndpoint, LocalInvite, openLanSettings() (+7 more)

### Community 70 - "MemoryStorage"
Cohesion: 0.12
Nodes (4): createClock(), FakeNotifier, MemoryStorage, setup()

### Community 71 - "PlayTimerNotifyPlugin.java"
Cohesion: 0.09
Nodes (3): PlayTimerNotifyPlugin, PlayTimerNotifyReceiver, DoozBillingPlugin

### Community 72 - "dooz-physical-board.ts"
Cohesion: 0.14
Nodes (3): Dooz3DStage, DoozPhysicalBoard, place()

### Community 76 - "@angular/core"
Cohesion: 0.18
Nodes (12): @angular/core, @angular/forms, QaActionId, PaletteTarget, challengeCode(), ShareCard, Language, TITLES (+4 more)

### Community 82 - "app.ts"
Cohesion: 0.09
Nodes (14): ASSIST_WARNING_KEYS, AssistAction, HomeTab, AppModals, MorrisLesson, ENVIRONMENT_THEMES, JourneyPanel, MorrisAiDecision (+6 more)

### Community 84 - "@capacitor/cli"
Cohesion: 0.50
Nodes (3): config, @capacitor/cli@^8.0.0, @capacitor/cli

## Knowledge Gaps
- **3 isolated node(s):** `OFFER`, `PURCHASE`, `RESTORE`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 483 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **35 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `@angular/core` connect `@angular/core` to `device-storage.ts`, `NPM Runtime Dependencies`, `dooz-history-panel.ts`, `online-client.ts`, `StoreService`, `CoinService`, `avatar.ts`, `player-stats.ts`, `item-catalog.ts`, `app.ts`, `app.spec.ts`, `play-timer.service.ts`, `SoundFx WebAudio Synthesizer`, `dooz.types.ts`, `app.config.ts`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **What connects `OFFER`, `PURCHASE`, `RESTORE` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `morris-engine.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07729468599033816 - nodes in this community are weakly interconnected._
- **Why does `App` connect `App` to `RoundRecord`, `online-client.ts`, `StoreService`, `dooz-physical-board.ts`, `PlayerStats`, `player-stats.ts`, `dooz-engine.ts`, `.onNativeBack`, `app.ts`, `app.spec.ts`, `.resetRoundState`, `room-coordinator.ts`, `.startGame`, `GameMode`, `.goToTitleMenu`, `app.config.ts`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Should `device-storage.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1422924901185771 - nodes in this community are weakly interconnected._
- **Why does `PlayTimerService` connect `PlayTimerService` to `.verifyParentPin`, `app.ts`, `play-timer.service.ts`, `@angular/core`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `NPM Runtime Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.060129509713228495 - nodes in this community are weakly interconnected._