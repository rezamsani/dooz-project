# Graph Report - dooz-project  (2026-12-03)

## Corpus Check
- 127 files · ~124,968 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 28 file(s) not represented in the graph (top: .xml 13, (none) 4, .bin 4)

## Summary
- 1565 nodes · 3850 edges · 90 communities (56 shown, 34 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 37 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a181f4b2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- morris-engine.ts
- OnlineClient
- coach-review.ts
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
- economy.spec.ts
- online-client.ts
- server.ts
- SoundFx WebAudio Synthesizer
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
- app.ts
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
- Dooz3DStage
- MainActivity.java
- Angular App Project Metadata
- AdiveryAds
- RivalryStore Atomic Persistence
- app.spec.ts
- generate-morris-endgames.mjs
- player-journey.ts
- LanSession
- ProfilePanel
- dooz.types.ts
- PlayTimerService
- player-stats.ts
- I18n
- store.service.ts
- RoundRecord
- dooz-history-panel.ts
- online-client.ts
- play-timer.spec.ts
- PlayTimerNotifyPlugin.java
- bot-personalities.ts
- server-rivalries.ts
- store.service.ts
- dooz.types.ts
- @angular/core
- ref_node_fs
- DailyChallenge
- GameMode
- online-server.test.mjs
- MorrisBoard
- AppModals
- PlayerDashboard
- @capacitor/cli
- PlayerProfile
- parseLanInvite
- @angular/common
- PlaySessionSummary

## God Nodes (most connected - your core abstractions)
1. `App` - 136 edges
2. `@angular/core` - 56 edges
3. `PlayTimerService` - 47 edges
4. `Player` - 41 edges
5. `StoreService` - 40 edges
6. `PlayerStats` - 37 edges
7. `SoundFx` - 35 edges
8. `GameVariant` - 35 edges
9. `DeviceStorage` - 34 edges
10. `OnlineClient` - 34 edges

## Surprising Connections (you probably didn't know these)
- `MorrisSearchLimits` --references--> `MorrisState`  [EXTRACTED]
  src/app/game/morris-engine.ts → src/app/game/morris.types.ts
- `MorrisSearchPosition` --references--> `MorrisState`  [EXTRACTED]
  src/app/game/morris-engine.ts → src/app/game/morris.types.ts
- `BotVariantRecord` --references--> `StarRating`  [EXTRACTED]
  src/app/game/store.service.ts → src/app/game/economy.config.ts
- `StoreProgressState` --references--> `GameVariant`  [EXTRACTED]
  src/app/game/store.service.ts → src/app/game/dooz.types.ts
- `createPreviewMorrisState()` --calls--> `createInitialMorrisState()`  [EXTRACTED]
  src/app/app.ts → src/app/game/morris-engine.ts

## Import Cycles
- None detected.

## Communities (90 total, 34 thin omitted)

### Community 0 - "morris-engine.ts"
Cohesion: 0.11
Nodes (26): ADJACENCY_NINE, ADJACENCY_TWELVE, applyMorrisMove(), applyMorrisPlace(), applyMorrisRemove(), canPlayerFly(), COMMON_MILLS, countPiecesOnBoard() (+18 more)

### Community 2 - "coach-review.ts"
Cohesion: 0.19
Nodes (12): CoachReview, MorrisLesson, reviewMorris(), applyDecision(), chooseMorrisAiDecision(), chooseMorrisBySearch(), evaluateMorrisBoard(), getMorrisMills() (+4 more)

### Community 3 - "NPM Runtime Dependencies"
Cohesion: 0.06
Nodes (45): dependencies, @angular/cdk@^21.0.0, @angular/common@^21.0.0, @angular/compiler@^21.0.0, @angular/core@^21.0.0, @angular/forms@^21.0.0, @angular/material@^21.0.0, @angular/platform-server@^21.0.0 (+37 more)

### Community 4 - "device-storage.ts"
Cohesion: 0.09
Nodes (18): @capacitor/preferences@^8.0.0, @capacitor/preferences, AppLogEntry, DeviceStorage, FILE_PATH_BY_GROUP, FILE_STORAGE, FileStoragePlugin, GROUP_KEYS (+10 more)

### Community 5 - "store.service.ts"
Cohesion: 0.14
Nodes (5): deriveNineLevelFromRecords(), emptyVariantRecords(), initialStoreState(), signStoreState(), StoreService

### Community 6 - "Android LAN Framing & Unit Tests"
Cohesion: 0.11
Nodes (4): ExampleInstrumentedTest, LanFrames, ExampleUnitTest, LanFramesTest

### Community 7 - "NPM DevDependencies & Tooling"
Cohesion: 0.09
Nodes (23): devDependencies, @angular/build@^21.0.0, @angular/cli@^21.0.0, @angular/compiler-cli@^21.0.0, cross-env@^10.1.0, jsdom@^27.0.0, postcss@^8.5.3, tailwindcss@^4.1.12 (+15 more)

### Community 8 - "App"
Cohesion: 0.05
Nodes (3): App, CameraPreset, ChoiceOption

### Community 9 - "com.getcapacitor.PluginCall"
Cohesion: 0.16
Nodes (5): DoozBillingPlugin, Action, OFFER, PURCHASE, RESTORE

### Community 11 - "RoomCoordinator"
Cohesion: 0.18
Nodes (6): createEmptyBoard(), randomHex(), RoomCoordinator, RoomIdentityStore, sanitizePlayerName(), sendJson()

### Community 12 - "StoreItem"
Cohesion: 0.10
Nodes (10): ItemCategory, ItemTier, AVATAR_DETAILS, ItemCatalog, ItemPaletteSpec, STARTER_AVATAR_ITEMS, STORE_ITEMS, StoreItem (+2 more)

### Community 14 - ".findWifiLink"
Cohesion: 0.15
Nodes (3): LanAddresses, WifiLink, LanAddressesTest

### Community 15 - "dooz-engine.ts"
Cohesion: 0.18
Nodes (26): personalityMove(), win(), applyMove(), checkWinner(), chooseAiMove(), chooseInfiniteBySearch(), encodeQueue(), evaluateBoardHeuristic() (+18 more)

### Community 17 - "economy.spec.ts"
Cohesion: 0.23
Nodes (9): ECONOMY_CONFIG, StarRating, calculateBotWinReward(), calculateLegacyRetroactiveCoins(), calculateTotalPoolByMode(), sum(), getStarRate(), getStarsForAssists() (+1 more)

### Community 18 - "online-client.ts"
Cohesion: 0.17
Nodes (6): @capacitor/core@^8.6.3, @capacitor/core, TestSocket, onlineSocketUrl(), RuntimeConfig, serverOrigin()

### Community 19 - "server.ts"
Cohesion: 0.14
Nodes (12): rooms, server, settings, origin(), publicRuntimeSettings(), angularApp, app, browserDistFolder (+4 more)

### Community 20 - "SoundFx WebAudio Synthesizer"
Cohesion: 0.10
Nodes (9): ImpactProfile, IMPACTS, PIECE_SOUNDS, PieceSound, renderImpact(), MUSIC_PATHS, MusicTrack, Note (+1 more)

### Community 22 - "room-coordinator.ts"
Cohesion: 0.14
Nodes (27): PlayerAvatar, InfiniteSearch, BoardRule, Player, QUICK_EMOTES, QuickEmoteId, ScoreBoard, TurnTimeLimit (+19 more)

### Community 23 - "NPM Scripts & Workflows"
Cohesion: 0.13
Nodes (15): scripts, android:init, android:open, android:sync, build, build:mobile, dev, lint (+7 more)

### Community 24 - "build-mobile.mjs"
Cohesion: 0.15
Nodes (8): build, envFile, root, settings, compile, online, root, { webPort }

### Community 25 - "PlayTimerModal"
Cohesion: 0.16
Nodes (4): TimerBackgroundBehavior, TimerEndBehavior, PlayTimerModal, PlayTimerSettings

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

### Community 33 - "app.ts"
Cohesion: 0.12
Nodes (18): ASSIST_WARNING_KEYS, AssistAction, createPreviewMorrisState(), HomeTab, AppliedMove, CellValue, GameState, MoveSnapshot (+10 more)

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
Cohesion: 0.11
Nodes (10): CloudSyncAdapter, CoinPackBillingAdapter, CoinService, CoinTransaction, CoinWalletState, daysBetweenIso(), emptyWallet(), fnv1aHex() (+2 more)

### Community 40 - "avatar.ts"
Cohesion: 0.09
Nodes (28): AVATAR_IDS, CARTOON_AVATARS, CartoonAvatar, cartoonAvatarUrl(), gravatarUrl(), hashGravatarEmail(), isSafeCustomAvatarDataUrl(), MAX_CUSTOM_AVATAR_BYTES (+20 more)

### Community 43 - "Angular Lint & Test Architects"
Cohesion: 0.29
Nodes (7): architect, lint, test, builder, options, lintFilePatterns, builder

### Community 46 - "Angular App Project Metadata"
Cohesion: 0.33
Nodes (6): prefix, projectType, root, schematics, sourceRoot, app

### Community 47 - "AdiveryAds"
Cohesion: 0.13
Nodes (4): AdiveryAds, AdiveryPlugin, plugin, RewardedAdStatus

### Community 51 - "app.spec.ts"
Cohesion: 0.13
Nodes (7): NATIVE_TWELVE_BILLING, Operation, plugin, native, TwelveBilling, TwelveBillingPlugin, TwelveStoreStatus

### Community 52 - "generate-morris-endgames.mjs"
Cohesion: 0.14
Nodes (13): typescript@~5.9.2, typescript, {
  applyDecision, createInitialMorrisState, generateLegalDecisions, getMorrisAdjacency, getMorrisMills,
}, assetDir, better(), { chooseMorrisEndgame, morrisEndgameValue }, {
  getMorrisEndgameIndex, MORRIS_TRIPLE_COUNT: width, morrisEndgameAsset, morrisTripleRank,
}, loadGameModule() (+5 more)

### Community 55 - "LanSession"
Cohesion: 0.11
Nodes (6): LanPlugin, LanSession, Event, LocalTestTransport, pairedSessions(), ClientWsMessage

### Community 57 - "dooz.types.ts"
Cohesion: 0.15
Nodes (14): ColorSwatch, CURATED_COLOR_SWATCHES, getDefaultPieceHex(), hexToRgb(), hexToRgba(), mixHex(), normalizeHex(), ColorPalettePicker (+6 more)

### Community 58 - "PlayTimerService"
Cohesion: 0.11
Nodes (5): clampMinutes(), defaultSettings(), emptySessionStats(), hashPin(), PlayTimerService

### Community 59 - "player-stats.ts"
Cohesion: 0.22
Nodes (9): AiStarterMode, COINS_PER_ROUND, count(), emptyRecord(), MatchOutcome, MatchResult, PlayerRecord, restoreRecord() (+1 more)

### Community 66 - "store.service.ts"
Cohesion: 0.15
Nodes (13): BotId, BOTS, getBotById(), VariantEvolution, GameVariant, EconomyConfigShape, BotRoster, JourneyPanel (+5 more)

### Community 68 - "dooz-history-panel.ts"
Cohesion: 0.15
Nodes (10): DOOZ_BENEFITS, DoozBenefit, DoozHistoryPanel, HISTORY_ERAS, HistoryEra, VARIANT_EVOLUTION, EnvironmentOption, QuickEmote (+2 more)

### Community 69 - "online-client.ts"
Cohesion: 0.14
Nodes (14): bytes(), checkLanStatus(), lanAvailable(), LanNetworkStatus, LanSettingsTarget, LocalEndpoint, LocalInvite, openLanSettings() (+6 more)

### Community 70 - "play-timer.spec.ts"
Cohesion: 0.11
Nodes (5): TimerClockAdapter, createClock(), FakeNotifier, MemoryStorage, setup()

### Community 71 - "PlayTimerNotifyPlugin.java"
Cohesion: 0.09
Nodes (3): PlayTimerNotifyPlugin, PlayTimerNotifyReceiver, DoozBillingPlugin

### Community 72 - "bot-personalities.ts"
Cohesion: 0.21
Nodes (17): BotDefinition, personalityMorris(), preparePersonalityMorris(), SEARCH_BY_BOT, usesMorrisEndgame(), Difficulty, chooseMorrisEndgame(), EndgameIndex (+9 more)

### Community 73 - "server-rivalries.ts"
Cohesion: 0.33
Nodes (4): GuestIdentity, Journal, Meeting, Rivalry

### Community 74 - "store.service.ts"
Cohesion: 0.25
Nodes (7): BotVariantRecord, fnv1aHex(), hashQaPass(), ItemAccessInfo, ItemLockStatus, signLegacyStoreState(), StoreProgressState

### Community 75 - "dooz.types.ts"
Cohesion: 0.23
Nodes (11): BoardColorTokens, STAGE_ENV_CONFIG, StageEnvironmentConfig, DoozPieceSvg, BoardTheme, ColorMode, ENVIRONMENT_THEMES, EnvironmentTheme (+3 more)

### Community 76 - "@angular/core"
Cohesion: 0.14
Nodes (16): @angular/core, @angular/forms, QaActionId, PLAY_TIMER_CONFIG, PlayTimerConfigShape, PlayTimerPreset, PlayTimerRing, RivalryPanel (+8 more)

### Community 84 - "@capacitor/cli"
Cohesion: 0.50
Nodes (3): config, @capacitor/cli@^8.0.0, @capacitor/cli

### Community 87 - "@angular/common"
Cohesion: 0.13
Nodes (5): @angular/common, NativePlayTimerNotify, PLAY_TIMER_NOTIFY_PLUGIN, PlayTimerNotifier, PlayTimerNotifyPlugin

## Knowledge Gaps
- **3 isolated node(s):** `OFFER`, `PURCHASE`, `RESTORE`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 479 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **34 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `App` connect `App` to `morris-engine.ts`, `coach-review.ts`, `StoreItem`, `dooz-engine.ts`, `.resetRoundState`, `room-coordinator.ts`, `.goToTitleMenu`, `app.config.ts`, `app.ts`, `Dooz3DStage`, `.onNativeBack`, `.startGame`, `player-stats.ts`, `store.service.ts`, `RoundRecord`, `online-client.ts`, `GameMode`, `parseLanInvite`, `.switchOfflineMatchVariant`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **What connects `OFFER`, `PURCHASE`, `RESTORE` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `morris-engine.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11290322580645161 - nodes in this community are weakly interconnected._
- **Why does `@angular/core` connect `@angular/core` to `coach-review.ts`, `NPM Runtime Dependencies`, `device-storage.ts`, `StoreItem`, `economy.spec.ts`, `online-client.ts`, `SoundFx WebAudio Synthesizer`, `room-coordinator.ts`, `app.config.ts`, `app.ts`, `CoinService`, `avatar.ts`, `AdiveryAds`, `app.spec.ts`, `dooz.types.ts`, `player-stats.ts`, `store.service.ts`, `dooz-history-panel.ts`, `online-client.ts`, `play-timer.spec.ts`, `store.service.ts`, `dooz.types.ts`, `@angular/common`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `NPM Runtime Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06183574879227053 - nodes in this community are weakly interconnected._
- **Why does `SoundFx` connect `SoundFx WebAudio Synthesizer` to `app.ts`, `dooz.types.ts`, `@angular/core`, `room-coordinator.ts`, `dooz.types.ts`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `device-storage.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0858974358974359 - nodes in this community are weakly interconnected._