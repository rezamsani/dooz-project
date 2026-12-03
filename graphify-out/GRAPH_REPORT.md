# Graph Report - dooz-project  (2026-12-03)

## Corpus Check
- 127 files · ~124,858 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 28 file(s) not represented in the graph (top: .xml 13, (none) 4, .bin 4)

## Summary
- 1567 nodes · 3850 edges · 88 communities (52 shown, 36 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 37 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2c97fe75`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- morris-engine.ts
- OnlineClient
- lan-session.spec.ts
- NPM Runtime Dependencies
- device-storage.ts
- store.service.ts
- Android LAN Framing & Unit Tests
- NPM DevDependencies & Tooling
- App
- com.getcapacitor.PluginCall
- PlayerStats
- RoomCoordinator
- StoreItem
- LanTransportPlugin
- .findWifiLink
- dooz-engine.ts
- bot-personalities.ts
- online-client.ts
- server.ts
- SoundFx WebAudio Synthesizer
- app.ts
- NPM Scripts & Workflows
- build-mobile.mjs
- play-timer.service.ts
- TypeScript Compiler Config
- ESLint Configuration
- Angular SSR Config & Routes
- Project Source ZIP Allowlist Exporter
- Angular Serve & Proxy Targets
- DoozAdsPlugin
- Dooz 2D 3x3 Board Component
- Angular Workspace Root Config
- Angular Build Configurations
- Angular SSR Build Options
- Capacitor Mobile Build Budget
- Project Settings & Env Overrides
- CoinService
- avatar.ts
- BotRoster
- ChoiceSheet Bottom-Sheet UI
- Angular Lint & Test Architects
- dooz-3d-stage.ts
- MainActivity.java
- Angular App Project Metadata
- DeviceStorage
- RivalryStore Atomic Persistence
- app.spec.ts
- generate-morris-endgames.mjs
- player-stats.ts
- LanSession
- ProfilePanel
- dooz.types.ts
- PlayTimerService
- iran-portrait.ts
- PlaySessionSummary
- I18n
- DailyChallenge
- dooz-history-panel.ts
- online-client.ts
- play-timer.spec.ts
- PlayTimerNotifyPlugin.java
- ColorPalettePicker
- MorrisBoard
- ColorMode
- RoundRecord
- @angular/core
- FakeNotifier
- coach-review.ts
- TestSocket
- online-server.test.mjs
- PlayTimerNotifyPlugin
- AppModals
- PlayerDashboard
- @capacitor/cli
- createSharedMemFs
- parseLanInvite
- PlayTimerNotifier

## God Nodes (most connected - your core abstractions)
1. `App` - 133 edges
2. `@angular/core` - 56 edges
3. `PlayTimerService` - 47 edges
4. `StoreService` - 41 edges
5. `Player` - 41 edges
6. `PlayerStats` - 37 edges
7. `SoundFx` - 35 edges
8. `DeviceStorage` - 34 edges
9. `OnlineClient` - 34 edges
10. `GameVariant` - 33 edges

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

## Communities (88 total, 36 thin omitted)

### Community 0 - "morris-engine.ts"
Cohesion: 0.12
Nodes (25): ADJACENCY_NINE, ADJACENCY_TWELVE, applyMorrisMove(), applyMorrisPlace(), applyMorrisRemove(), canPlayerFly(), COMMON_MILLS, countPiecesOnBoard() (+17 more)

### Community 2 - "lan-session.spec.ts"
Cohesion: 0.16
Nodes (3): Event, LocalTestTransport, pairedSessions()

### Community 3 - "NPM Runtime Dependencies"
Cohesion: 0.06
Nodes (45): dependencies, @angular/cdk@^21.0.0, @angular/compiler@^21.0.0, @angular/core@^21.0.0, @angular/forms@^21.0.0, @angular/material@^21.0.0, @angular/platform-server@^21.0.0, @capacitor/android@^8.6.3 (+37 more)

### Community 4 - "device-storage.ts"
Cohesion: 0.15
Nodes (16): @capacitor/preferences@^8.0.0, @capacitor/preferences, AppLogEntry, FILE_PATH_BY_GROUP, FILE_STORAGE, FileStoragePlugin, GROUP_KEYS, GROUPS (+8 more)

### Community 5 - "store.service.ts"
Cohesion: 0.06
Nodes (33): RETIRED_AVATAR_ITEM_IDS, BotId, BOTS, getBotById(), GameVariant, ECONOMY_CONFIG, EconomyConfigShape, StarRating (+25 more)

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
Cohesion: 0.17
Nodes (3): BoardTheme, EnvironmentTheme, PlayerStats

### Community 11 - "RoomCoordinator"
Cohesion: 0.20
Nodes (6): generateRoomCode(), RoomCoordinator, RoomIdentityStore, sanitizePlayerName(), sanitizeRoomCode(), sendJson()

### Community 12 - "StoreItem"
Cohesion: 0.09
Nodes (10): ItemCategory, ItemTier, AVATAR_DETAILS, ItemCatalog, ItemPaletteSpec, STARTER_AVATAR_ITEMS, STORE_ITEMS, StoreItem (+2 more)

### Community 14 - ".findWifiLink"
Cohesion: 0.15
Nodes (3): LanAddresses, WifiLink, LanAddressesTest

### Community 15 - "dooz-engine.ts"
Cohesion: 0.18
Nodes (27): personalityMove(), win(), AppliedMove, applyMove(), checkWinner(), chooseAiMove(), chooseInfiniteBySearch(), encodeQueue() (+19 more)

### Community 17 - "bot-personalities.ts"
Cohesion: 0.21
Nodes (17): BotDefinition, personalityMorris(), preparePersonalityMorris(), SEARCH_BY_BOT, usesMorrisEndgame(), Difficulty, chooseMorrisEndgame(), EndgameIndex (+9 more)

### Community 18 - "online-client.ts"
Cohesion: 0.13
Nodes (11): @angular/common@^21.0.0, @angular/common, @capacitor/core, CreateOptions, NativePlayTimerNotify, PLAY_TIMER_NOTIFY_PLUGIN, challengeCode(), ShareCard (+3 more)

### Community 19 - "server.ts"
Cohesion: 0.14
Nodes (10): angularApp, app, browserDistFolder, reqHandler, GuestIdentity, Journal, Meeting, Rivalry (+2 more)

### Community 20 - "SoundFx WebAudio Synthesizer"
Cohesion: 0.10
Nodes (9): ImpactProfile, IMPACTS, PIECE_SOUNDS, PieceSound, renderImpact(), MUSIC_PATHS, MusicTrack, Note (+1 more)

### Community 22 - "app.ts"
Cohesion: 0.10
Nodes (46): ASSIST_WARNING_KEYS, AssistAction, createPreviewMorrisState(), HomeTab, PlayerAvatar, createEmptyBoard(), BoardRule, CellValue (+38 more)

### Community 23 - "NPM Scripts & Workflows"
Cohesion: 0.13
Nodes (15): scripts, android:init, android:open, android:sync, build, build:mobile, dev, lint (+7 more)

### Community 24 - "build-mobile.mjs"
Cohesion: 0.15
Nodes (8): build, envFile, root, settings, compile, online, root, { webPort }

### Community 25 - "play-timer.service.ts"
Cohesion: 0.16
Nodes (4): TimerBackgroundBehavior, TimerEndBehavior, PlayTimerModal, PlayTimerSettings

### Community 26 - "TypeScript Compiler Config"
Cohesion: 0.14
Nodes (13): compilerOptions, allowJs, esModuleInterop, module, moduleResolution, noEmitOnError, outDir, rootDir (+5 more)

### Community 27 - "ESLint Configuration"
Cohesion: 0.17
Nodes (10): angular, {defineConfig}, eslint, tseslint, angular-eslint@21.1.0, eslint@^9.39.1, typescript-eslint@8.47.0, angular-eslint (+2 more)

### Community 29 - "Angular SSR Config & Routes"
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
Cohesion: 0.23
Nodes (12): { onlinePort }, rooms, server, settings, developmentSettings(), origin(), port(), publicRuntimeSettings() (+4 more)

### Community 39 - "CoinService"
Cohesion: 0.10
Nodes (11): CloudSyncAdapter, CoinPackBillingAdapter, CoinService, CoinTransaction, CoinWalletState, daysBetweenIso(), emptyWallet(), fnv1aHex() (+3 more)

### Community 40 - "avatar.ts"
Cohesion: 0.14
Nodes (18): AVATAR_IDS, CARTOON_AVATARS, CartoonAvatar, cartoonAvatarUrl(), gravatarUrl(), hashGravatarEmail(), isSafeCustomAvatarDataUrl(), MAX_CUSTOM_AVATAR_BYTES (+10 more)

### Community 43 - "Angular Lint & Test Architects"
Cohesion: 0.29
Nodes (7): architect, lint, test, builder, options, lintFilePatterns, builder

### Community 44 - "dooz-3d-stage.ts"
Cohesion: 0.13
Nodes (5): CameraPreset, Dooz3DStage, STAGE_ENV_CONFIG, StageEnvironmentConfig, PieceTray

### Community 46 - "Angular App Project Metadata"
Cohesion: 0.33
Nodes (6): prefix, projectType, root, schematics, sourceRoot, app

### Community 51 - "app.spec.ts"
Cohesion: 0.07
Nodes (11): AdiveryAds, AdiveryPlugin, plugin, RewardedAdStatus, NATIVE_TWELVE_BILLING, Operation, plugin, native (+3 more)

### Community 52 - "generate-morris-endgames.mjs"
Cohesion: 0.14
Nodes (13): typescript@~5.9.2, typescript, {
  applyDecision, createInitialMorrisState, generateLegalDecisions, getMorrisAdjacency, getMorrisMills,
}, assetDir, better(), { chooseMorrisEndgame, morrisEndgameValue }, {
  getMorrisEndgameIndex, MORRIS_TRIPLE_COUNT: width, morrisEndgameAsset, morrisTripleRank,
}, loadGameModule() (+5 more)

### Community 54 - "player-stats.ts"
Cohesion: 0.22
Nodes (9): AiStarterMode, COINS_PER_ROUND, count(), emptyRecord(), MatchOutcome, MatchResult, PlayerRecord, restoreRecord() (+1 more)

### Community 55 - "LanSession"
Cohesion: 0.19
Nodes (4): LanPlugin, LanSession, ClientWsMessage, OnlineRoomManager

### Community 57 - "dooz.types.ts"
Cohesion: 0.18
Nodes (16): BoardColorTokens, ColorSwatch, CURATED_COLOR_SWATCHES, getDefaultPieceHex(), hexToRgb(), hexToRgba(), mixHex(), PieceShades (+8 more)

### Community 58 - "PlayTimerService"
Cohesion: 0.11
Nodes (5): clampMinutes(), defaultSettings(), emptySessionStats(), hashPin(), PlayTimerService

### Community 59 - "iran-portrait.ts"
Cohesion: 0.18
Nodes (10): CACHE, ERA_MARKS, FIGURE_MARKS, HAIRS, Headwear, HEADWEAR, IranPortrait, PALETTES (+2 more)

### Community 68 - "dooz-history-panel.ts"
Cohesion: 0.14
Nodes (11): DOOZ_BENEFITS, DoozBenefit, DoozHistoryPanel, HISTORY_ERAS, HistoryEra, VARIANT_EVOLUTION, VariantEvolution, EnvironmentOption (+3 more)

### Community 69 - "online-client.ts"
Cohesion: 0.11
Nodes (14): bytes(), checkLanStatus(), lanAvailable(), LanNetworkStatus, LanSettingsTarget, LocalEndpoint, LocalInvite, openLanSettings() (+6 more)

### Community 70 - "play-timer.spec.ts"
Cohesion: 0.14
Nodes (5): TIMER_CLOCK, TimerClockAdapter, createClock(), MemoryStorage, setup()

### Community 71 - "PlayTimerNotifyPlugin.java"
Cohesion: 0.09
Nodes (3): PlayTimerNotifyPlugin, PlayTimerNotifyReceiver, DoozBillingPlugin

### Community 76 - "@angular/core"
Cohesion: 0.15
Nodes (15): @angular/core, @angular/forms, QaActionId, PaletteTarget, PLAY_TIMER_CONFIG, PlayTimerConfigShape, PlayTimerPreset, PlayTimerRing (+7 more)

### Community 78 - "coach-review.ts"
Cohesion: 0.18
Nodes (12): CoachReview, MorrisLesson, reviewMorris(), applyDecision(), chooseMorrisAiDecision(), chooseMorrisBySearch(), evaluateMorrisBoard(), getMorrisMills() (+4 more)

### Community 80 - "online-server.test.mjs"
Cohesion: 0.14
Nodes (3): nextMessage(), output, tracks

### Community 84 - "@capacitor/cli"
Cohesion: 0.50
Nodes (3): config, @capacitor/cli@^8.0.0, @capacitor/cli

## Knowledge Gaps
- **3 isolated node(s):** `OFFER`, `PURCHASE`, `RESTORE`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 482 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **36 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `App` connect `App` to `morris-engine.ts`, `online-client.ts`, `store.service.ts`, `PlayerStats`, `RoundRecord`, `dooz-3d-stage.ts`, `StoreItem`, `coach-review.ts`, `dooz-engine.ts`, `.onNativeBack`, `app.spec.ts`, `.startGame`, `.resetRoundState`, `app.ts`, `parseLanInvite`, `player-stats.ts`, `.onNativeBack`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.102) - this node is a cross-community bridge._
- **What connects `OFFER`, `PURCHASE`, `RESTORE` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `morris-engine.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11827956989247312 - nodes in this community are weakly interconnected._
- **Why does `@angular/core` connect `@angular/core` to `NPM Runtime Dependencies`, `device-storage.ts`, `dooz-history-panel.ts`, `store.service.ts`, `CoinService`, `avatar.ts`, `play-timer.spec.ts`, `dooz-3d-stage.ts`, `StoreItem`, `coach-review.ts`, `dooz-engine.ts`, `online-client.ts`, `app.spec.ts`, `SoundFx WebAudio Synthesizer`, `app.ts`, `player-stats.ts`, `dooz.types.ts`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Should `NPM Runtime Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06183574879227053 - nodes in this community are weakly interconnected._
- **Why does `PlayTimerService` connect `PlayTimerService` to `play-timer.spec.ts`, `@angular/core`, `app.ts`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `store.service.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05568039950062422 - nodes in this community are weakly interconnected._