# Graph Report - dooz-project  (2026-12-03)

## Corpus Check
- 128 files · ~127,210 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 28 file(s) not represented in the graph (top: .xml 13, (none) 4, .bin 4)

## Summary
- 1589 nodes · 3926 edges · 93 communities (56 shown, 37 thin omitted)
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
- player-score.ts
- LanTransportPlugin
- .findWifiLink
- dooz-engine.ts
- item-catalog.ts
- play-timer.service.ts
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
- player-stats.ts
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
- coin.service.ts
- GameVariant
- PlayTimerNotifyPlugin
- online-server.test.mjs
- MorrisBoard
- AppModals
- .verifyParentPin
- @capacitor/cli
- store.service.ts
- item-catalog.ts
- coach-review.ts
- BotRoster
- PlaySessionSummary
- PlayerDashboard
- createSharedMemFs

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
- `Journey` --references--> `BotId`  [EXTRACTED]
  src/app/game/player-journey.ts → src/app/game/bot-personalities.ts
- `VariantEvolution` --references--> `GameVariant`  [EXTRACTED]
  src/app/game/dooz-history-panel.ts → src/app/game/dooz.types.ts
- `AppliedMove` --references--> `CellValue`  [EXTRACTED]
  src/app/game/dooz-engine.ts → src/app/game/dooz.types.ts
- `EconomyConfigShape` --references--> `GameVariant`  [EXTRACTED]
  src/app/game/economy.config.ts → src/app/game/dooz.types.ts
- `StoreProgressState` --references--> `GameVariant`  [EXTRACTED]
  src/app/game/store.service.ts → src/app/game/dooz.types.ts

## Import Cycles
- None detected.

## Communities (93 total, 37 thin omitted)

### Community 0 - "morris-engine.ts"
Cohesion: 0.11
Nodes (36): reviewMorris(), ADJACENCY_NINE, ADJACENCY_TWELVE, applyDecision(), applyMorrisMove(), applyMorrisPlace(), applyMorrisRemove(), canPlayerFly() (+28 more)

### Community 2 - "device-storage.ts"
Cohesion: 0.19
Nodes (14): @capacitor/preferences, AppLogEntry, FILE_PATH_BY_GROUP, FILE_STORAGE, FileStoragePlugin, GROUP_KEYS, GROUPS, KEY_TO_GROUP (+6 more)

### Community 3 - "NPM Runtime Dependencies"
Cohesion: 0.06
Nodes (46): dependencies, @angular/cdk@^21.0.0, @angular/common@^21.0.0, @angular/compiler@^21.0.0, @angular/core@^21.0.0, @angular/forms@^21.0.0, @angular/material@^21.0.0, @angular/platform-server@^21.0.0 (+38 more)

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
Cohesion: 0.14
Nodes (3): AiStarterMode, emptyRecord(), PlayerStats

### Community 11 - "RoomCoordinator"
Cohesion: 0.18
Nodes (8): createEmptyBoard(), generateRoomCode(), randomHex(), RoomCoordinator, RoomIdentityStore, sanitizePlayerName(), sanitizeRoomCode(), sendJson()

### Community 12 - "player-score.ts"
Cohesion: 0.33
Nodes (5): COINS_PER_ROUND, count(), MatchResult, PlayerRecord, restoreRecord()

### Community 14 - ".findWifiLink"
Cohesion: 0.15
Nodes (3): LanAddresses, WifiLink, LanAddressesTest

### Community 15 - "dooz-engine.ts"
Cohesion: 0.19
Nodes (26): personalityMove(), win(), AppliedMove, applyMove(), checkWinner(), chooseAiMove(), chooseInfiniteBySearch(), encodeQueue() (+18 more)

### Community 17 - "item-catalog.ts"
Cohesion: 0.17
Nodes (3): ItemTier, StoreItem, StorePanel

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
Cohesion: 0.11
Nodes (38): ASSIST_WARNING_KEYS, AssistAction, createPreviewMorrisState(), HomeTab, PlayerAvatar, InfiniteSearch, BoardRule, CellValue (+30 more)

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
Cohesion: 0.22
Nodes (3): CoinService, emptyWallet(), signWalletState()

### Community 40 - "avatar.ts"
Cohesion: 0.13
Nodes (19): AVATAR_IDS, CARTOON_AVATARS, CartoonAvatar, cartoonAvatarUrl(), gravatarUrl(), hashGravatarEmail(), isSafeCustomAvatarDataUrl(), MAX_CUSTOM_AVATAR_BYTES (+11 more)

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
Cohesion: 0.20
Nodes (9): CACHE, ERA_MARKS, FIGURE_MARKS, HAIRS, HEADWEAR, IranPortrait, PALETTES, PortraitEra (+1 more)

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
Cohesion: 0.14
Nodes (23): BoardColorTokens, ColorSwatch, getDefaultPieceHex(), hexToRgb(), hexToRgba(), mixHex(), PieceShades, relativeLuminance() (+15 more)

### Community 58 - "PlayTimerService"
Cohesion: 0.13
Nodes (3): clampMinutes(), defaultSettings(), PlayTimerService

### Community 59 - "player-stats.ts"
Cohesion: 0.17
Nodes (7): CURATED_COLOR_SWATCHES, normalizeHex(), ColorPalettePicker, PaletteTarget, ENVIRONMENT_THEMES, EnvironmentTheme, PersistentStats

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

### Community 74 - "PlayerJourney"
Cohesion: 0.15
Nodes (7): tehranDay(), BADGES, DailyResult, initial(), Journey, PlayerJourney, MatchOutcome

### Community 76 - "@angular/core"
Cohesion: 0.17
Nodes (12): @angular/core, @angular/forms, QaActionId, PlayTimerRing, challengeCode(), ShareCard, Language, TITLES (+4 more)

### Community 77 - "coin.service.ts"
Cohesion: 0.09
Nodes (15): CloudSyncAdapter, CoinPackBillingAdapter, CoinTransaction, CoinWalletState, daysBetweenIso(), fnv1aHex(), RewardedAdAdapter, ECONOMY_CONFIG (+7 more)

### Community 78 - "GameVariant"
Cohesion: 0.24
Nodes (6): BotId, getBotById(), GameVariant, BotWinRewardResult, calculateBotWinReward(), getBotModeMaxCoins()

### Community 84 - "@capacitor/cli"
Cohesion: 0.50
Nodes (3): config, @capacitor/cli@^8.0.0, @capacitor/cli

### Community 85 - "store.service.ts"
Cohesion: 0.18
Nodes (13): RETIRED_AVATAR_ITEM_IDS, StarRating, BotVariantRecord, deriveNineLevelFromRecords(), emptyVariantRecords(), fnv1aHex(), hashQaPass(), initialStoreState() (+5 more)

### Community 86 - "item-catalog.ts"
Cohesion: 0.18
Nodes (7): ItemCategory, AVATAR_DETAILS, ItemCatalog, ItemPaletteSpec, STARTER_AVATAR_ITEMS, STORE_ITEMS, UnlockCondition

### Community 87 - "coach-review.ts"
Cohesion: 0.22
Nodes (6): CoachReview, MorrisLesson, MorrisAiDecision, MorrisSearchLimits, MorrisSearchPosition, MorrisState

## Knowledge Gaps
- **3 isolated node(s):** `OFFER`, `PURCHASE`, `RESTORE`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 483 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **37 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `App` connect `App` to `morris-engine.ts`, `RoundRecord`, `online-client.ts`, `dooz-physical-board.ts`, `PlayerStats`, `GameVariant`, `dooz-engine.ts`, `.onNativeBack`, `item-catalog.ts`, `app.spec.ts`, `.resetRoundState`, `room-coordinator.ts`, `.startGame`, `.applyAssist`, `coach-review.ts`, `.goToTitleMenu`, `app.config.ts`?**
  _High betweenness centrality (0.105) - this node is a cross-community bridge._
- **What connects `OFFER`, `PURCHASE`, `RESTORE` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `morris-engine.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11282051282051282 - nodes in this community are weakly interconnected._
- **Why does `@angular/core` connect `@angular/core` to `morris-engine.ts`, `device-storage.ts`, `NPM Runtime Dependencies`, `dooz-history-panel.ts`, `online-client.ts`, `avatar.ts`, `PlayerJourney`, `coin.service.ts`, `play-timer.service.ts`, `app.spec.ts`, `SoundFx WebAudio Synthesizer`, `store.service.ts`, `room-coordinator.ts`, `coach-review.ts`, `item-catalog.ts`, `dooz.types.ts`, `player-stats.ts`, `app.config.ts`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `NPM Runtime Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.060129509713228495 - nodes in this community are weakly interconnected._
- **Why does `SoundFx` connect `SoundFx WebAudio Synthesizer` to `play-timer.service.ts`, `player-stats.ts`, `@angular/core`, `room-coordinator.ts`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `Android LAN Framing & Unit Tests` be split into smaller, more focused modules?**
  _Cohesion score 0.10574712643678161 - nodes in this community are weakly interconnected._