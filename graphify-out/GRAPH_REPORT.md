# Graph Report - dooz-project  (2026-12-03)

## Corpus Check
- 127 files · ~124,058 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 28 file(s) not represented in the graph (top: .xml 13, (none) 4, .bin 4)

## Summary
- 1561 nodes · 3834 edges · 93 communities (57 shown, 36 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 37 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3db8e955`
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
- bot-personalities.ts
- economy.spec.ts
- online-client.ts
- server.ts
- SoundFx WebAudio Synthesizer
- app.ts
- NPM Scripts & Workflows
- build-mobile.mjs
- play-timer.service.ts
- TypeScript Compiler Config
- ESLint Configuration
- I18n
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
- Dooz3DStage
- MainActivity.java
- Angular App Project Metadata
- app.spec.ts
- RivalryStore Atomic Persistence
- app.spec.ts
- generate-morris-endgames.mjs
- player-journey.ts
- LanSession
- ProfilePanel
- dooz.types.ts
- PlayTimerService
- iran-portrait.ts
- item-catalog.ts
- GameVariant
- PlayTimerModal
- dooz-history-panel.ts
- online-client.ts
- play-timer.spec.ts
- PlayTimerNotifyPlugin.java
- ColorPalettePicker
- morris-board.ts
- app.config.server.ts
- app.ts
- @angular/core
- PlayerProfile
- server-rivalries.ts
- ref_node_fs
- online-server.test.mjs
- AppModals
- PlayerDashboard
- @capacitor/cli
- PlaySessionSummary
- parseLanInvite
- PlayTimerNotifyPlugin
- @angular/compiler@^21.0.0
- @capacitor/android@^8.6.3
- @capacitor/filesystem
- express
- three@^0.187.0

## God Nodes (most connected - your core abstractions)
1. `App` - 131 edges
2. `@angular/core` - 56 edges
3. `PlayTimerService` - 47 edges
4. `Player` - 41 edges
5. `StoreService` - 40 edges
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
- `Journey` --references--> `BotId`  [EXTRACTED]
  src/app/game/player-journey.ts → src/app/game/bot-personalities.ts
- `EconomyConfigShape` --references--> `GameVariant`  [EXTRACTED]
  src/app/game/economy.config.ts → src/app/game/dooz.types.ts

## Import Cycles
- None detected.

## Communities (93 total, 36 thin omitted)

### Community 0 - "morris-engine.ts"
Cohesion: 0.12
Nodes (25): ADJACENCY_NINE, ADJACENCY_TWELVE, applyMorrisMove(), applyMorrisPlace(), applyMorrisRemove(), canPlayerFly(), COMMON_MILLS, countPiecesOnBoard() (+17 more)

### Community 2 - "lan-session.spec.ts"
Cohesion: 0.16
Nodes (3): Event, LocalTestTransport, pairedSessions()

### Community 3 - "NPM Runtime Dependencies"
Cohesion: 0.06
Nodes (33): dependencies, @angular/cdk@^21.0.0, @angular/common@^21.0.0, @angular/core@^21.0.0, @angular/forms@^21.0.0, @angular/material@^21.0.0, @angular/platform-server@^21.0.0, @capacitor/app@^8.1.2 (+25 more)

### Community 4 - "device-storage.ts"
Cohesion: 0.07
Nodes (23): @capacitor/preferences@^8.0.0, @capacitor/preferences, AppLogEntry, DeviceStorage, FILE_PATH_BY_GROUP, FILE_STORAGE, FileStoragePlugin, GROUP_KEYS (+15 more)

### Community 5 - "store.service.ts"
Cohesion: 0.11
Nodes (11): deriveNineLevelFromRecords(), emptyVariantRecords(), fnv1aHex(), hashQaPass(), initialStoreState(), ItemAccessInfo, ItemLockStatus, signLegacyStoreState() (+3 more)

### Community 6 - "Android LAN Framing & Unit Tests"
Cohesion: 0.11
Nodes (4): ExampleInstrumentedTest, LanFrames, ExampleUnitTest, LanFramesTest

### Community 7 - "NPM DevDependencies & Tooling"
Cohesion: 0.11
Nodes (26): devDependencies, @angular/build@^21.0.0, @angular/cli@^21.0.0, @angular/compiler-cli@^21.0.0, cross-env@^10.1.0, jsdom@^27.0.0, postcss@^8.5.3, tailwindcss@^4.1.12 (+18 more)

### Community 9 - "com.getcapacitor.PluginCall"
Cohesion: 0.16
Nodes (5): DoozBillingPlugin, Action, OFFER, PURCHASE, RESTORE

### Community 10 - "PlayerStats"
Cohesion: 0.11
Nodes (9): AiStarterMode, ColorMode, ENVIRONMENT_THEMES, EnvironmentOption, EnvironmentTheme, ViewMode, emptyRecord(), PersistentStats (+1 more)

### Community 11 - "RoomCoordinator"
Cohesion: 0.20
Nodes (7): createEmptyBoard(), generateRoomCode(), RoomCoordinator, RoomIdentityStore, sanitizePlayerName(), sanitizeRoomCode(), sendJson()

### Community 12 - "StoreItem"
Cohesion: 0.19
Nodes (3): ItemTier, StoreItem, StorePanel

### Community 14 - ".findWifiLink"
Cohesion: 0.15
Nodes (3): LanAddresses, WifiLink, LanAddressesTest

### Community 15 - "bot-personalities.ts"
Cohesion: 0.06
Nodes (60): BotDefinition, personalityMorris(), personalityMove(), win(), preparePersonalityMorris(), SEARCH_BY_BOT, usesMorrisEndgame(), CoachReview (+52 more)

### Community 17 - "economy.spec.ts"
Cohesion: 0.20
Nodes (11): ECONOMY_CONFIG, EconomyConfigShape, StarRating, calculateBotWinReward(), calculateLegacyRetroactiveCoins(), calculateTotalPoolByMode(), sum(), getStarRate() (+3 more)

### Community 18 - "online-client.ts"
Cohesion: 0.18
Nodes (5): @capacitor/core, TestSocket, onlineSocketUrl(), RuntimeConfig, serverOrigin()

### Community 19 - "server.ts"
Cohesion: 0.14
Nodes (12): rooms, server, settings, origin(), publicRuntimeSettings(), angularApp, app, browserDistFolder (+4 more)

### Community 20 - "SoundFx WebAudio Synthesizer"
Cohesion: 0.10
Nodes (9): ImpactProfile, IMPACTS, PIECE_SOUNDS, PieceSound, renderImpact(), MUSIC_PATHS, MusicTrack, Note (+1 more)

### Community 22 - "app.ts"
Cohesion: 0.19
Nodes (23): PlayerAvatar, BoardRule, GameMode, PieceStyleOption, Player, QUICK_EMOTES, QuickEmoteId, ScoreBoard (+15 more)

### Community 23 - "NPM Scripts & Workflows"
Cohesion: 0.13
Nodes (15): scripts, android:init, android:open, android:sync, build, build:mobile, dev, lint (+7 more)

### Community 24 - "build-mobile.mjs"
Cohesion: 0.15
Nodes (8): build, envFile, root, settings, compile, online, root, { webPort }

### Community 25 - "play-timer.service.ts"
Cohesion: 0.10
Nodes (15): @angular/common, PLAY_TIMER_CONFIG, PlayTimerConfigShape, PlayTimerPreset, TimerBackgroundBehavior, TimerEndBehavior, NativePlayTimerNotify, PLAY_TIMER_NOTIFY_PLUGIN (+7 more)

### Community 26 - "TypeScript Compiler Config"
Cohesion: 0.14
Nodes (13): compilerOptions, allowJs, esModuleInterop, module, moduleResolution, noEmitOnError, outDir, rootDir (+5 more)

### Community 27 - "ESLint Configuration"
Cohesion: 0.17
Nodes (10): angular, {defineConfig}, eslint, tseslint, angular-eslint@21.1.0, eslint@^9.39.1, typescript-eslint@8.47.0, angular-eslint (+2 more)

### Community 29 - "I18n"
Cohesion: 0.13
Nodes (8): @angular/router@^21.0.0, @angular/router, routes, I18n, MESSAGES, screen, startedAt, status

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
Cohesion: 0.11
Nodes (10): CloudSyncAdapter, CoinPackBillingAdapter, CoinService, CoinTransaction, CoinWalletState, daysBetweenIso(), emptyWallet(), fnv1aHex() (+2 more)

### Community 40 - "avatar.ts"
Cohesion: 0.21
Nodes (12): AVATAR_IDS, CARTOON_AVATARS, cartoonAvatarUrl(), gravatarUrl(), hashGravatarEmail(), isSafeCustomAvatarDataUrl(), MAX_CUSTOM_AVATAR_BYTES, normalizeAvatar() (+4 more)

### Community 41 - "BotRoster"
Cohesion: 0.27
Nodes (6): BOTS, BotRoster, JourneyPanel, BADGES, DailyResult, Journey

### Community 43 - "Angular Lint & Test Architects"
Cohesion: 0.29
Nodes (7): architect, lint, test, builder, options, lintFilePatterns, builder

### Community 46 - "Angular App Project Metadata"
Cohesion: 0.33
Nodes (6): prefix, projectType, root, schematics, sourceRoot, app

### Community 47 - "app.spec.ts"
Cohesion: 0.13
Nodes (5): AdiveryAds, AdiveryPlugin, plugin, RewardedAdStatus, TIMER_CLOCK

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

### Community 54 - "player-journey.ts"
Cohesion: 0.22
Nodes (3): initial(), PlayerJourney, MatchOutcome

### Community 55 - "LanSession"
Cohesion: 0.19
Nodes (3): LanPlugin, LanSession, ClientWsMessage

### Community 57 - "dooz.types.ts"
Cohesion: 0.14
Nodes (21): BoardColorTokens, ColorSwatch, CURATED_COLOR_SWATCHES, getDefaultPieceHex(), hexToRgb(), hexToRgba(), mixHex(), normalizeHex() (+13 more)

### Community 58 - "PlayTimerService"
Cohesion: 0.11
Nodes (5): clampMinutes(), defaultSettings(), emptySessionStats(), hashPin(), PlayTimerService

### Community 59 - "iran-portrait.ts"
Cohesion: 0.15
Nodes (14): epicPortraitUrl(), LEGACY_PACK_IDS, RIVAL_HEADWEAR, CACHE, ERA_MARKS, FIGURE_MARKS, HAIRS, Headwear (+6 more)

### Community 60 - "item-catalog.ts"
Cohesion: 0.15
Nodes (9): CartoonAvatar, STARTER_AVATARS, ItemCategory, AVATAR_DETAILS, ItemCatalog, ItemPaletteSpec, STARTER_AVATAR_ITEMS, STORE_ITEMS (+1 more)

### Community 66 - "GameVariant"
Cohesion: 0.29
Nodes (6): BotId, getBotById(), VariantEvolution, GameVariant, BotWinRewardResult, getBotModeMaxCoins()

### Community 68 - "dooz-history-panel.ts"
Cohesion: 0.16
Nodes (9): DOOZ_BENEFITS, DoozBenefit, DoozHistoryPanel, HISTORY_ERAS, HistoryEra, VARIANT_EVOLUTION, QuickEmote, AdSlotComponent (+1 more)

### Community 69 - "online-client.ts"
Cohesion: 0.12
Nodes (13): bytes(), checkLanStatus(), lanAvailable(), LanNetworkStatus, LanSettingsTarget, LocalEndpoint, LocalInvite, openLanSettings() (+5 more)

### Community 70 - "play-timer.spec.ts"
Cohesion: 0.12
Nodes (4): createClock(), FakeNotifier, MemoryStorage, setup()

### Community 71 - "PlayTimerNotifyPlugin.java"
Cohesion: 0.09
Nodes (3): PlayTimerNotifyPlugin, PlayTimerNotifyReceiver, DoozBillingPlugin

### Community 73 - "morris-board.ts"
Cohesion: 0.16
Nodes (9): MorrisBoard, getMorrisEdges(), MORRIS_NODES, MorrisEdge, MorrisMill, MorrisNodeCoord, MorrisSnapshot, MorrisTurnAction (+1 more)

### Community 74 - "app.config.server.ts"
Cohesion: 0.21
Nodes (8): @angular/platform-browser@^21.0.0, @angular/ssr@^21.0.0, @angular/platform-browser, @angular/ssr, appConfig, config, serverConfig, serverRoutes

### Community 75 - "app.ts"
Cohesion: 0.15
Nodes (13): ASSIST_WARNING_KEYS, AssistAction, createPreviewMorrisState(), HomeTab, MorrisLesson, GameState, MoveSnapshot, PIECE_STYLES (+5 more)

### Community 76 - "@angular/core"
Cohesion: 0.19
Nodes (11): @angular/core, @angular/forms, QaActionId, PlayTimerRing, RivalryPanel, Language, TITLES, TranslatePipe (+3 more)

### Community 78 - "server-rivalries.ts"
Cohesion: 0.33
Nodes (4): GuestIdentity, Journal, Meeting, Rivalry

### Community 84 - "@capacitor/cli"
Cohesion: 0.50
Nodes (3): config, @capacitor/cli@^8.0.0, @capacitor/cli

## Knowledge Gaps
- **3 isolated node(s):** `OFFER`, `PURCHASE`, `RESTORE`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 480 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **36 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `App` connect `App` to `morris-engine.ts`, `GameVariant`, `online-client.ts`, `app.config.server.ts`, `app.ts`, `StoreItem`, `bot-personalities.ts`, `.onNativeBack`, `.stopReplayAutoPlay`, `app.spec.ts`, `.resetRoundState`, `app.ts`, `.startGame`, `parseLanInvite`, `.goToTitleMenu`, `I18n`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **What connects `OFFER`, `PURCHASE`, `RESTORE` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `morris-engine.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11827956989247312 - nodes in this community are weakly interconnected._
- **Why does `@angular/core` connect `@angular/core` to `NPM Runtime Dependencies`, `device-storage.ts`, `store.service.ts`, `NPM DevDependencies & Tooling`, `PlayerStats`, `bot-personalities.ts`, `economy.spec.ts`, `online-client.ts`, `SoundFx WebAudio Synthesizer`, `app.ts`, `play-timer.service.ts`, `I18n`, `CoinService`, `avatar.ts`, `BotRoster`, `app.spec.ts`, `app.spec.ts`, `dooz.types.ts`, `item-catalog.ts`, `dooz-history-panel.ts`, `morris-board.ts`, `app.config.server.ts`, `app.ts`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `NPM Runtime Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._
- **Why does `SoundFx` connect `SoundFx WebAudio Synthesizer` to `app.ts`, `@angular/core`, `bot-personalities.ts`, `app.ts`, `dooz.types.ts`, `play-timer.service.ts`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `device-storage.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07030527289546716 - nodes in this community are weakly interconnected._