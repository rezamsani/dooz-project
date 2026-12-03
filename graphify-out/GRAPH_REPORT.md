# Graph Report - dooz-project  (2026-12-03)

## Corpus Check
- 129 files · ~128,118 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 28 file(s) not represented in the graph (top: .xml 13, (none) 4, .bin 4)

## Summary
- 1600 nodes · 3974 edges · 87 communities (51 shown, 36 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 38 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1003c8e0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- morris-engine.ts
- OnlineClient
- NPM Runtime Dependencies
- coach-review.ts
- StoreService
- Android LAN Framing & Unit Tests
- NPM DevDependencies & Tooling
- App
- com.getcapacitor.PluginCall
- PlayerStats
- RoomCoordinator
- room-coordinator.ts
- LanTransportPlugin
- .findWifiLink
- dooz-engine.ts
- item-catalog.ts
- morris-endgame.ts
- server.ts
- SoundFx WebAudio Synthesizer
- runtime-config.ts
- NPM Scripts & Workflows
- build-mobile.mjs
- PlayTimerModal
- TypeScript Compiler Config
- ESLint Configuration
- app.config.ts
- Project Source ZIP Allowlist Exporter
- Angular Serve & Proxy Targets
- DoozAdsPlugin
- PlayerJourney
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
- TwelveBilling
- MainActivity.java
- Angular App Project Metadata
- item-catalog.ts
- RoundRecord
- RivalryStore Atomic Persistence
- app.spec.ts
- generate-morris-endgames.mjs
- twelve-billing.ts
- LanSession
- ProfilePanel
- dooz.types.ts
- PlayTimerService
- ColorPalettePicker
- lan-session.spec.ts
- TwelveBillingPlugin
- AdiveryPlugin
- online-client.ts
- play-timer.spec.ts
- PlayTimerNotifyPlugin.java
- dooz-physical-board.ts
- online-client.spec.ts
- parseLanInvite
- BotRoster
- @angular/core
- store.service.ts
- RewardedAdAdapter
- PlaySessionSummary
- online-server.test.mjs
- morris-board.ts
- AppModals
- CloudSyncAdapter
- @capacitor/cli
- PlayerDashboard
- app.ts

## God Nodes (most connected - your core abstractions)
1. `App` - 136 edges
2. `@angular/core` - 57 edges
3. `PlayTimerService` - 47 edges
4. `Player` - 43 edges
5. `StoreService` - 42 edges
6. `GameVariant` - 39 edges
7. `PlayerStats` - 38 edges
8. `SoundFx` - 36 edges
9. `DeviceStorage` - 34 edges
10. `OnlineClient` - 34 edges

## Surprising Connections (you probably didn't know these)
- `InfiniteSearch` --references--> `Player`  [EXTRACTED]
  src/app/game/dooz-engine.ts → src/app/game/dooz.types.ts
- `SocketMeta` --references--> `Player`  [EXTRACTED]
  src/app/game/room-coordinator.ts → src/app/game/dooz.types.ts
- `AppliedMove` --references--> `CellValue`  [EXTRACTED]
  src/app/game/dooz-engine.ts → src/app/game/dooz.types.ts
- `QuickEmote` --references--> `DoozIconName`  [EXTRACTED]
  src/app/game/dooz.types.ts → src/app/ui/dooz-icon.ts
- `createPreviewMorrisState()` --calls--> `createInitialMorrisState()`  [EXTRACTED]
  src/app/app.ts → src/app/game/morris-engine.ts

## Import Cycles
- None detected.

## Communities (87 total, 36 thin omitted)

### Community 0 - "morris-engine.ts"
Cohesion: 0.12
Nodes (26): ADJACENCY_NINE, ADJACENCY_TWELVE, applyMorrisMove(), applyMorrisPlace(), applyMorrisRemove(), canPlayerFly(), COMMON_MILLS, countPiecesOnBoard() (+18 more)

### Community 3 - "NPM Runtime Dependencies"
Cohesion: 0.06
Nodes (46): dependencies, @angular/cdk@^21.0.0, @angular/common@^21.0.0, @angular/compiler@^21.0.0, @angular/core@^21.0.0, @angular/forms@^21.0.0, @angular/material@^21.0.0, @angular/platform-server@^21.0.0 (+38 more)

### Community 4 - "coach-review.ts"
Cohesion: 0.21
Nodes (12): CoachReview, MorrisLesson, reviewMorris(), applyDecision(), chooseMorrisAiDecision(), chooseMorrisBySearch(), evaluateMorrisBoard(), getMorrisMills() (+4 more)

### Community 5 - "StoreService"
Cohesion: 0.12
Nodes (8): deriveNineLevelFromRecords(), emptyVariantRecords(), fnv1aHex(), hashQaPass(), initialStoreState(), signLegacyStoreState(), signStoreState(), StoreService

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
Cohesion: 0.05
Nodes (24): @capacitor/preferences, AppLogEntry, DeviceStorage, FILE_PATH_BY_GROUP, FILE_STORAGE, FileStoragePlugin, GROUP_KEYS, GROUPS (+16 more)

### Community 11 - "RoomCoordinator"
Cohesion: 0.18
Nodes (5): RoomCoordinator, RoomIdentityStore, sanitizePlayerName(), sendJson(), OnlineRoomManager

### Community 12 - "room-coordinator.ts"
Cohesion: 0.18
Nodes (11): createPreviewMorrisState(), createEmptyBoard(), createInitialMorrisState(), getInitialPieceCount(), ALLOWED_EMOTE_IDS, generateRoomCode(), RandomBytes, randomHex() (+3 more)

### Community 14 - ".findWifiLink"
Cohesion: 0.15
Nodes (3): LanAddresses, WifiLink, LanAddressesTest

### Community 15 - "dooz-engine.ts"
Cohesion: 0.13
Nodes (28): personalityMove(), win(), DailyChallenge, AppliedMove, applyMove(), checkWinner(), chooseAiMove(), chooseInfiniteBySearch() (+20 more)

### Community 18 - "morris-endgame.ts"
Cohesion: 0.31
Nodes (11): personalityMorris(), chooseMorrisEndgame(), EndgameIndex, getMorrisEndgameIndex(), MORRIS_TRIPLE_COUNT, morrisEndgameAsset(), morrisTripleRank(), loading (+3 more)

### Community 19 - "server.ts"
Cohesion: 0.14
Nodes (10): angularApp, app, browserDistFolder, reqHandler, GuestIdentity, Journal, Meeting, Rivalry (+2 more)

### Community 20 - "SoundFx WebAudio Synthesizer"
Cohesion: 0.10
Nodes (9): ImpactProfile, IMPACTS, PIECE_SOUNDS, PieceSound, renderImpact(), MUSIC_PATHS, MusicTrack, Note (+1 more)

### Community 22 - "runtime-config.ts"
Cohesion: 0.26
Nodes (5): @capacitor/core@^8.6.3, @capacitor/core, onlineSocketUrl(), RuntimeConfig, serverOrigin()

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
Cohesion: 0.23
Nodes (12): { onlinePort }, rooms, server, settings, developmentSettings(), origin(), port(), publicRuntimeSettings() (+4 more)

### Community 39 - "CoinService"
Cohesion: 0.19
Nodes (5): CoinService, daysBetweenIso(), emptyWallet(), fnv1aHex(), signWalletState()

### Community 40 - "avatar.ts"
Cohesion: 0.08
Nodes (32): AVATAR_IDS, CARTOON_AVATARS, CartoonAvatar, cartoonAvatarUrl(), gravatarUrl(), hashGravatarEmail(), isSafeCustomAvatarDataUrl(), MAX_CUSTOM_AVATAR_BYTES (+24 more)

### Community 43 - "Angular Lint & Test Architects"
Cohesion: 0.29
Nodes (7): architect, lint, test, builder, options, lintFilePatterns, builder

### Community 46 - "Angular App Project Metadata"
Cohesion: 0.33
Nodes (6): prefix, projectType, root, schematics, sourceRoot, app

### Community 47 - "item-catalog.ts"
Cohesion: 0.11
Nodes (13): EnvironmentOption, EnvironmentTheme, PieceStyle, ItemCategory, ItemTier, EnvironmentPicker, AVATAR_DETAILS, ItemCatalog (+5 more)

### Community 51 - "app.spec.ts"
Cohesion: 0.21
Nodes (3): AdiveryAds, plugin, RewardedAdStatus

### Community 52 - "generate-morris-endgames.mjs"
Cohesion: 0.14
Nodes (13): typescript@~5.9.2, typescript, {
  applyDecision, createInitialMorrisState, generateLegalDecisions, getMorrisAdjacency, getMorrisMills,
}, assetDir, better(), { chooseMorrisEndgame, morrisEndgameValue }, {
  getMorrisEndgameIndex, MORRIS_TRIPLE_COUNT: width, morrisEndgameAsset, morrisTripleRank,
}, loadGameModule() (+5 more)

### Community 54 - "twelve-billing.ts"
Cohesion: 0.38
Nodes (5): NATIVE_TWELVE_BILLING, Operation, plugin, native, TwelveStoreStatus

### Community 55 - "LanSession"
Cohesion: 0.27
Nodes (3): LanPlugin, LanSession, ClientWsMessage

### Community 57 - "dooz.types.ts"
Cohesion: 0.12
Nodes (28): BoardColorTokens, ColorSwatch, CURATED_COLOR_SWATCHES, getDefaultPieceHex(), hexToRgb(), hexToRgba(), mixHex(), normalizeHex() (+20 more)

### Community 58 - "PlayTimerService"
Cohesion: 0.11
Nodes (5): clampMinutes(), defaultSettings(), emptySessionStats(), hashPin(), PlayTimerService

### Community 60 - "lan-session.spec.ts"
Cohesion: 0.16
Nodes (3): Event, LocalTestTransport, pairedSessions()

### Community 69 - "online-client.ts"
Cohesion: 0.11
Nodes (16): QuickEmoteId, bytes(), checkLanStatus(), lanAvailable(), LanNetworkStatus, LanSettingsTarget, LocalEndpoint, LocalInvite (+8 more)

### Community 70 - "play-timer.spec.ts"
Cohesion: 0.06
Nodes (10): NativePlayTimerNotify, PLAY_TIMER_NOTIFY_PLUGIN, PlayTimerNotifier, PlayTimerNotifyPlugin, TIMER_CLOCK, TimerClockAdapter, createClock(), FakeNotifier (+2 more)

### Community 71 - "PlayTimerNotifyPlugin.java"
Cohesion: 0.09
Nodes (3): PlayTimerNotifyPlugin, PlayTimerNotifyReceiver, DoozBillingPlugin

### Community 72 - "dooz-physical-board.ts"
Cohesion: 0.13
Nodes (4): Dooz3DStage, createWoodFinish(), DoozPhysicalBoard, place()

### Community 76 - "@angular/core"
Cohesion: 0.09
Nodes (22): @angular/core, @angular/forms, QaActionId, PaletteTarget, DOOZ_BENEFITS, DoozBenefit, HISTORY_ERAS, HistoryEra (+14 more)

### Community 77 - "store.service.ts"
Cohesion: 0.09
Nodes (35): @angular/common, BotId, BOTS, getBotById(), preparePersonalityMorris(), SEARCH_BY_BOT, usesMorrisEndgame(), CoinPackBillingAdapter (+27 more)

### Community 80 - "online-server.test.mjs"
Cohesion: 0.14
Nodes (3): nextMessage(), output, tracks

### Community 81 - "morris-board.ts"
Cohesion: 0.17
Nodes (8): MorrisBoard, getMorrisEdges(), MORRIS_NODES, MorrisEdge, MorrisMill, MorrisNodeCoord, MorrisTurnAction, MorrisVariant

### Community 84 - "@capacitor/cli"
Cohesion: 0.50
Nodes (3): config, @capacitor/cli@^8.0.0, @capacitor/cli

### Community 89 - "app.ts"
Cohesion: 0.09
Nodes (34): ASSIST_WARNING_KEYS, AssistAction, HomeTab, BotDefinition, DoozHistoryPanel, AiStarterMode, BoardRule, BoardTheme (+26 more)

## Knowledge Gaps
- **3 isolated node(s):** `OFFER`, `PURCHASE`, `RESTORE`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 487 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **36 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `@angular/core` connect `@angular/core` to `NPM Runtime Dependencies`, `coach-review.ts`, `online-client.ts`, `play-timer.spec.ts`, `avatar.ts`, `online-client.spec.ts`, `PlayerStats`, `store.service.ts`, `item-catalog.ts`, `morris-board.ts`, `app.spec.ts`, `SoundFx WebAudio Synthesizer`, `twelve-billing.ts`, `runtime-config.ts`, `app.ts`, `app.config.ts`, `dooz.types.ts`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **What connects `OFFER`, `PURCHASE`, `RESTORE` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `morris-engine.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.125 - nodes in this community are weakly interconnected._
- **Why does `App` connect `App` to `morris-engine.ts`, `.goToTitleMenu`, `.switchOfflineMatchVariant`, `online-client.ts`, `avatar.ts`, `parseLanInvite`, `store.service.ts`, `dooz-engine.ts`, `RoundRecord`, `app.spec.ts`, `.resetRoundState`, `.startGame`, `app.ts`, `.onWindowKeyDown`, `app.config.ts`, `dooz.types.ts`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Should `.goToTitleMenu` be split into smaller, more focused modules?**
  _Cohesion score 0.14619883040935672 - nodes in this community are weakly interconnected._
- **Why does `PlayTimerService` connect `PlayTimerService` to `app.ts`, `@angular/core`, `play-timer.spec.ts`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `NPM Runtime Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.060129509713228495 - nodes in this community are weakly interconnected._