# Graph Report - dooz-project  (2026-12-03)

## Corpus Check
- 127 files · ~125,024 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 28 file(s) not represented in the graph (top: .xml 13, (none) 4, .bin 4)

## Summary
- 1566 nodes · 3850 edges · 85 communities (53 shown, 32 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 37 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `46d15718`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- morris-engine.ts
- OnlineClient
- DeviceStorage
- NPM Runtime Dependencies
- device-storage.ts
- store.service.ts
- Android LAN Framing & Unit Tests
- NPM DevDependencies & Tooling
- App
- com.getcapacitor.PluginCall
- PlayerStats
- RoomCoordinator
- bot-personalities.ts
- LanTransportPlugin
- .findWifiLink
- dooz-engine.ts
- economy.spec.ts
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
- StoreItem
- RivalryStore Atomic Persistence
- app.spec.ts
- generate-morris-endgames.mjs
- player-journey.ts
- LanSession
- ProfilePanel
- dooz.types.ts
- PlayTimerService
- player-stats.ts
- lan-session.spec.ts
- player-journey.ts
- PlayTimerNotifier
- dooz-history-panel.ts
- online-client.ts
- play-timer.spec.ts
- PlayTimerNotifyPlugin.java
- bot-personalities.ts
- MemoryStorage
- store.service.ts
- TimerClockAdapter
- @angular/core
- createSharedMemFs
- online-server.test.mjs
- MorrisBoard
- AppModals
- PlayerDashboard
- @capacitor/cli
- parseLanInvite
- @angular/common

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
- `InfiniteSearch` --references--> `Player`  [EXTRACTED]
  src/app/game/dooz-engine.ts → src/app/game/dooz.types.ts
- `Journey` --references--> `BotId`  [EXTRACTED]
  src/app/game/player-journey.ts → src/app/game/bot-personalities.ts
- `VariantEvolution` --references--> `GameVariant`  [EXTRACTED]
  src/app/game/dooz-history-panel.ts → src/app/game/dooz.types.ts

## Import Cycles
- None detected.

## Communities (85 total, 32 thin omitted)

### Community 0 - "morris-engine.ts"
Cohesion: 0.08
Nodes (44): CoachReview, MorrisLesson, reviewMorris(), ADJACENCY_NINE, ADJACENCY_TWELVE, applyDecision(), applyMorrisMove(), applyMorrisPlace() (+36 more)

### Community 3 - "NPM Runtime Dependencies"
Cohesion: 0.06
Nodes (46): dependencies, @angular/cdk@^21.0.0, @angular/common@^21.0.0, @angular/compiler@^21.0.0, @angular/core@^21.0.0, @angular/forms@^21.0.0, @angular/material@^21.0.0, @angular/platform-server@^21.0.0 (+38 more)

### Community 4 - "device-storage.ts"
Cohesion: 0.15
Nodes (16): @capacitor/preferences@^8.0.0, @capacitor/preferences, AppLogEntry, FILE_PATH_BY_GROUP, FILE_STORAGE, FileStoragePlugin, GROUP_KEYS, GROUPS (+8 more)

### Community 5 - "store.service.ts"
Cohesion: 0.14
Nodes (5): deriveNineLevelFromRecords(), emptyVariantRecords(), initialStoreState(), signStoreState(), StoreService

### Community 6 - "Android LAN Framing & Unit Tests"
Cohesion: 0.11
Nodes (4): ExampleInstrumentedTest, LanFrames, ExampleUnitTest, LanFramesTest

### Community 7 - "NPM DevDependencies & Tooling"
Cohesion: 0.09
Nodes (23): devDependencies, @angular/build@^21.0.0, @angular/cli@^21.0.0, @angular/compiler-cli@^21.0.0, cross-env@^10.1.0, jsdom@^27.0.0, postcss@^8.5.3, tailwindcss@^4.1.12 (+15 more)

### Community 9 - "com.getcapacitor.PluginCall"
Cohesion: 0.16
Nodes (5): DoozBillingPlugin, Action, OFFER, PURCHASE, RESTORE

### Community 11 - "RoomCoordinator"
Cohesion: 0.18
Nodes (8): createEmptyBoard(), generateRoomCode(), randomHex(), RoomCoordinator, RoomIdentityStore, sanitizePlayerName(), sanitizeRoomCode(), sendJson()

### Community 12 - "bot-personalities.ts"
Cohesion: 0.14
Nodes (13): BotDefinition, SEARCH_BY_BOT, Difficulty, ECONOMY_CONFIG, EconomyConfigShape, ItemCategory, ItemTier, AVATAR_DETAILS (+5 more)

### Community 14 - ".findWifiLink"
Cohesion: 0.15
Nodes (3): LanAddresses, WifiLink, LanAddressesTest

### Community 15 - "dooz-engine.ts"
Cohesion: 0.13
Nodes (29): personalityMove(), win(), DailyChallenge, AppliedMove, applyMove(), checkWinner(), chooseAiMove(), chooseInfiniteBySearch() (+21 more)

### Community 17 - "economy.spec.ts"
Cohesion: 0.19
Nodes (12): BotId, getBotById(), GameVariant, StarRating, BotWinRewardResult, calculateBotWinReward(), calculateTotalPoolByMode(), sum() (+4 more)

### Community 18 - "play-timer.service.ts"
Cohesion: 0.18
Nodes (11): PLAY_TIMER_CONFIG, PlayTimerConfigShape, PlayTimerPreset, TimerBackgroundBehavior, TimerEndBehavior, PersistedPlayTimer, PlayTimerSettings, PlayTimerStatus (+3 more)

### Community 19 - "server.ts"
Cohesion: 0.14
Nodes (10): angularApp, app, browserDistFolder, reqHandler, GuestIdentity, Journal, Meeting, Rivalry (+2 more)

### Community 20 - "SoundFx WebAudio Synthesizer"
Cohesion: 0.10
Nodes (9): ImpactProfile, IMPACTS, PIECE_SOUNDS, PieceSound, renderImpact(), MUSIC_PATHS, MusicTrack, Note (+1 more)

### Community 22 - "room-coordinator.ts"
Cohesion: 0.19
Nodes (23): PlayerAvatar, BoardRule, CellValue, Player, QuickEmoteId, ScoreBoard, TurnTimeLimit, WinResult (+15 more)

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

### Community 33 - "app.ts"
Cohesion: 0.10
Nodes (24): ASSIST_WARNING_KEYS, AssistAction, createPreviewMorrisState(), HomeTab, AiStarterMode, BoardTheme, ENVIRONMENT_THEMES, EnvironmentTheme (+16 more)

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
Cohesion: 0.09
Nodes (28): AVATAR_IDS, CARTOON_AVATARS, cartoonAvatarUrl(), gravatarUrl(), hashGravatarEmail(), isSafeCustomAvatarDataUrl(), MAX_CUSTOM_AVATAR_BYTES, normalizeAvatar() (+20 more)

### Community 43 - "Angular Lint & Test Architects"
Cohesion: 0.29
Nodes (7): architect, lint, test, builder, options, lintFilePatterns, builder

### Community 46 - "Angular App Project Metadata"
Cohesion: 0.33
Nodes (6): prefix, projectType, root, schematics, sourceRoot, app

### Community 47 - "StoreItem"
Cohesion: 0.20
Nodes (3): CartoonAvatar, StoreItem, StorePanel

### Community 51 - "app.spec.ts"
Cohesion: 0.05
Nodes (16): @capacitor/core, AdiveryAds, AdiveryPlugin, plugin, RewardedAdStatus, TestSocket, NATIVE_TWELVE_BILLING, Operation (+8 more)

### Community 52 - "generate-morris-endgames.mjs"
Cohesion: 0.14
Nodes (13): typescript@~5.9.2, typescript, {
  applyDecision, createInitialMorrisState, generateLegalDecisions, getMorrisAdjacency, getMorrisMills,
}, assetDir, better(), { chooseMorrisEndgame, morrisEndgameValue }, {
  getMorrisEndgameIndex, MORRIS_TRIPLE_COUNT: width, morrisEndgameAsset, morrisTripleRank,
}, loadGameModule() (+5 more)

### Community 55 - "LanSession"
Cohesion: 0.18
Nodes (4): LanPlugin, LanSession, ClientWsMessage, OnlineRoomManager

### Community 57 - "dooz.types.ts"
Cohesion: 0.10
Nodes (22): BoardColorTokens, ColorSwatch, CURATED_COLOR_SWATCHES, getDefaultPieceHex(), hexToRgb(), hexToRgba(), mixHex(), normalizeHex() (+14 more)

### Community 58 - "PlayTimerService"
Cohesion: 0.11
Nodes (5): clampMinutes(), defaultSettings(), emptySessionStats(), hashPin(), PlayTimerService

### Community 59 - "player-stats.ts"
Cohesion: 0.33
Nodes (5): COINS_PER_ROUND, count(), MatchResult, PlayerRecord, restoreRecord()

### Community 60 - "lan-session.spec.ts"
Cohesion: 0.16
Nodes (3): Event, LocalTestTransport, pairedSessions()

### Community 66 - "player-journey.ts"
Cohesion: 0.24
Nodes (7): BOTS, BotRoster, JourneyPanel, BADGES, DailyResult, Journey, MatchOutcome

### Community 68 - "dooz-history-panel.ts"
Cohesion: 0.14
Nodes (11): DOOZ_BENEFITS, DoozBenefit, DoozHistoryPanel, HISTORY_ERAS, HistoryEra, VARIANT_EVOLUTION, VariantEvolution, EnvironmentOption (+3 more)

### Community 69 - "online-client.ts"
Cohesion: 0.13
Nodes (12): bytes(), checkLanStatus(), lanAvailable(), LanNetworkStatus, LanSettingsTarget, LocalEndpoint, LocalInvite, openLanSettings() (+4 more)

### Community 70 - "play-timer.spec.ts"
Cohesion: 0.22
Nodes (3): createClock(), FakeNotifier, setup()

### Community 71 - "PlayTimerNotifyPlugin.java"
Cohesion: 0.09
Nodes (3): PlayTimerNotifyPlugin, PlayTimerNotifyReceiver, DoozBillingPlugin

### Community 72 - "bot-personalities.ts"
Cohesion: 0.24
Nodes (14): personalityMorris(), preparePersonalityMorris(), usesMorrisEndgame(), chooseMorrisEndgame(), EndgameIndex, getMorrisEndgameIndex(), MORRIS_TRIPLE_COUNT, morrisEndgameAsset() (+6 more)

### Community 74 - "store.service.ts"
Cohesion: 0.25
Nodes (7): BotVariantRecord, fnv1aHex(), hashQaPass(), ItemAccessInfo, ItemLockStatus, signLegacyStoreState(), StoreProgressState

### Community 76 - "@angular/core"
Cohesion: 0.13
Nodes (13): @angular/core, @angular/forms, QaActionId, challengeCode(), ShareCard, I18n, Language, TITLES (+5 more)

### Community 80 - "online-server.test.mjs"
Cohesion: 0.14
Nodes (3): nextMessage(), output, tracks

### Community 84 - "@capacitor/cli"
Cohesion: 0.50
Nodes (3): config, @capacitor/cli@^8.0.0, @capacitor/cli

### Community 87 - "@angular/common"
Cohesion: 0.25
Nodes (4): @angular/common, NativePlayTimerNotify, PLAY_TIMER_NOTIFY_PLUGIN, PlayTimerNotifyPlugin

## Knowledge Gaps
- **3 isolated node(s):** `OFFER`, `PURCHASE`, `RESTORE`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 481 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `App` connect `App` to `app.ts`, `online-client.ts`, `.onNativeBack`, `economy.spec.ts`, `app.spec.ts`, `.resetRoundState`, `room-coordinator.ts`, `.startGame`, `parseLanInvite`, `.goToTitleMenu`, `app.config.ts`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._
- **What connects `OFFER`, `PURCHASE`, `RESTORE` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `morris-engine.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08220211161387632 - nodes in this community are weakly interconnected._
- **Why does `@angular/core` connect `@angular/core` to `morris-engine.ts`, `NPM Runtime Dependencies`, `device-storage.ts`, `bot-personalities.ts`, `economy.spec.ts`, `play-timer.service.ts`, `SoundFx WebAudio Synthesizer`, `room-coordinator.ts`, `app.config.ts`, `app.ts`, `CoinService`, `avatar.ts`, `app.spec.ts`, `dooz.types.ts`, `player-journey.ts`, `dooz-history-panel.ts`, `play-timer.spec.ts`, `store.service.ts`, `@angular/common`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `NPM Runtime Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.060129509713228495 - nodes in this community are weakly interconnected._
- **Why does `SoundFx` connect `SoundFx WebAudio Synthesizer` to `app.ts`, `play-timer.service.ts`, `@angular/core`, `dooz.types.ts`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `store.service.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13548387096774195 - nodes in this community are weakly interconnected._