# Graph Report - dooz-project  (2026-12-03)

## Corpus Check
- 124 files · ~122,530 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .xml 13, (none) 4, .properties 2)

## Summary
- 1528 nodes · 3739 edges · 83 communities (50 shown, 33 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 36 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0a90dfbf`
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
- store-panel.ts
- LanTransportPlugin
- .findWifiLink
- dooz-engine.ts
- I18n
- app.config.ts
- server.ts
- SoundFx WebAudio Synthesizer
- app.ts
- NPM Scripts & Workflows
- build-mobile.mjs
- iran-portrait.ts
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
- DailyChallenge
- ChoiceSheet Bottom-Sheet UI
- Angular Lint & Test Architects
- Three.js 3D Stage Component
- MainActivity.java
- Angular App Project Metadata
- DeviceStorage
- RivalryStore Atomic Persistence
- app.spec.ts
- coach-review.ts
- @fontsource/material-icons@^5.2.0
- LanSession
- ProfilePanel
- dooz.types.ts
- PlayTimerService
- app.spec.ts
- PlayerDashboard
- TestSocket
- @capacitor/app
- dooz-history-panel.ts
- online-client.ts
- play-timer.spec.ts
- PlayTimerNotifyPlugin.java
- MorrisBoard
- RoundRecord
- app.ts
- @angular/router
- online-server.test.mjs
- AppModals
- @capacitor/cli
- parseLanInvite
- PlayTimerNotifyPlugin
- @angular/platform-server@^21.0.0
- @types/three@^0.187.0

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
- `MorrisSearchPosition` --references--> `MorrisState`  [EXTRACTED]
  src/app/game/morris-engine.ts → src/app/game/morris.types.ts
- `VariantEvolution` --references--> `GameVariant`  [EXTRACTED]
  src/app/game/dooz-history-panel.ts → src/app/game/dooz.types.ts
- `applyMorrisMove()` --calls--> `getOpponent()`  [EXTRACTED]
  src/app/game/morris-engine.ts → src/app/game/dooz-engine.ts
- `applyMorrisPlace()` --calls--> `getOpponent()`  [EXTRACTED]
  src/app/game/morris-engine.ts → src/app/game/dooz-engine.ts
- `applyMorrisRemove()` --calls--> `getOpponent()`  [EXTRACTED]
  src/app/game/morris-engine.ts → src/app/game/dooz-engine.ts

## Import Cycles
- None detected.

## Communities (83 total, 33 thin omitted)

### Community 0 - "morris-engine.ts"
Cohesion: 0.09
Nodes (40): createPreviewMorrisState(), personalityMorris(), reviewMorris(), ADJACENCY_NINE, ADJACENCY_TWELVE, applyDecision(), applyMorrisMove(), applyMorrisPlace() (+32 more)

### Community 1 - "OnlineClient"
Cohesion: 0.14
Nodes (4): PlayerAvatar, OnlineClient, OnlinePlayerInfo, PlayerSlot

### Community 2 - "lan-session.spec.ts"
Cohesion: 0.16
Nodes (3): Event, LocalTestTransport, pairedSessions()

### Community 3 - "NPM Runtime Dependencies"
Cohesion: 0.06
Nodes (33): dependencies, @angular/cdk@^21.0.0, @angular/common@^21.0.0, @angular/compiler@^21.0.0, @angular/core@^21.0.0, @angular/forms@^21.0.0, @angular/material@^21.0.0, @capacitor/android@^8.6.3 (+25 more)

### Community 4 - "device-storage.ts"
Cohesion: 0.14
Nodes (16): @capacitor/filesystem, @capacitor/preferences, AppLogEntry, FILE_PATH_BY_GROUP, FILE_STORAGE, FileStoragePlugin, GROUP_KEYS, GROUPS (+8 more)

### Community 5 - "store.service.ts"
Cohesion: 0.05
Nodes (36): RETIRED_AVATAR_ITEM_IDS, BotId, BOTS, getBotById(), GameVariant, EconomyConfigShape, StarRating, BotRoster (+28 more)

### Community 6 - "Android LAN Framing & Unit Tests"
Cohesion: 0.16
Nodes (4): ExampleInstrumentedTest, LanFrames, ExampleUnitTest, LanFramesTest

### Community 7 - "NPM DevDependencies & Tooling"
Cohesion: 0.10
Nodes (28): devDependencies, @angular/build@^21.0.0, @angular/cli@^21.0.0, @angular/compiler-cli@^21.0.0, cross-env@^10.1.0, jsdom@^27.0.0, postcss@^8.5.3, tailwindcss@^4.1.12 (+20 more)

### Community 9 - "com.getcapacitor.PluginCall"
Cohesion: 0.16
Nodes (5): DoozBillingPlugin, Action, OFFER, PURCHASE, RESTORE

### Community 10 - "PlayerStats"
Cohesion: 0.11
Nodes (7): COINS_PER_ROUND, count(), emptyRecord(), MatchResult, PlayerRecord, restoreRecord(), PlayerStats

### Community 11 - "RoomCoordinator"
Cohesion: 0.18
Nodes (8): createEmptyBoard(), generateRoomCode(), randomHex(), RoomCoordinator, RoomIdentityStore, sanitizePlayerName(), sanitizeRoomCode(), sendJson()

### Community 12 - "store-panel.ts"
Cohesion: 0.06
Nodes (17): CloudSyncAdapter, CoinPackBillingAdapter, CoinTransaction, CoinWalletState, RewardedAdAdapter, ECONOMY_CONFIG, ItemCategory, ItemTier (+9 more)

### Community 14 - ".findWifiLink"
Cohesion: 0.15
Nodes (3): LanAddresses, WifiLink, LanAddressesTest

### Community 15 - "dooz-engine.ts"
Cohesion: 0.17
Nodes (28): BotDefinition, personalityMove(), win(), SEARCH_BY_BOT, applyMove(), checkWinner(), chooseAiMove(), chooseInfiniteBySearch() (+20 more)

### Community 18 - "app.config.ts"
Cohesion: 0.13
Nodes (14): @angular/common, @angular/core, @capacitor/core, CreateOptions, NativePlayTimerNotify, PLAY_TIMER_NOTIFY_PLUGIN, challengeCode(), ShareCard (+6 more)

### Community 19 - "server.ts"
Cohesion: 0.14
Nodes (10): angularApp, app, browserDistFolder, reqHandler, GuestIdentity, Journal, Meeting, Rivalry (+2 more)

### Community 20 - "SoundFx WebAudio Synthesizer"
Cohesion: 0.10
Nodes (9): ImpactProfile, IMPACTS, PIECE_SOUNDS, PieceSound, renderImpact(), MUSIC_PATHS, MusicTrack, Note (+1 more)

### Community 22 - "app.ts"
Cohesion: 0.13
Nodes (31): AppliedMove, InfiniteSearch, BoardRule, CellValue, GameMode, Player, QuickEmoteId, ScoreBoard (+23 more)

### Community 23 - "NPM Scripts & Workflows"
Cohesion: 0.13
Nodes (15): scripts, android:init, android:open, android:sync, build, build:mobile, dev, lint (+7 more)

### Community 24 - "build-mobile.mjs"
Cohesion: 0.15
Nodes (8): build, envFile, root, settings, compile, online, root, { webPort }

### Community 25 - "iran-portrait.ts"
Cohesion: 0.18
Nodes (10): CACHE, ERA_MARKS, FIGURE_MARKS, HAIRS, Headwear, HEADWEAR, IranPortrait, PALETTES (+2 more)

### Community 26 - "TypeScript Compiler Config"
Cohesion: 0.14
Nodes (13): compilerOptions, allowJs, esModuleInterop, module, moduleResolution, noEmitOnError, outDir, rootDir (+5 more)

### Community 27 - "ESLint Configuration"
Cohesion: 0.17
Nodes (10): angular, {defineConfig}, eslint, tseslint, angular-eslint@21.1.0, eslint@^9.39.1, typescript-eslint@8.47.0, angular-eslint (+2 more)

### Community 29 - "Angular SSR Config & Routes"
Cohesion: 0.21
Nodes (8): @angular/platform-browser@^21.0.0, @angular/ssr@^21.0.0, @angular/platform-browser, @angular/ssr, appConfig, config, serverConfig, serverRoutes

### Community 30 - "Project Source ZIP Allowlist Exporter"
Cohesion: 0.27
Nodes (8): ALLOWED_DIRS, ALLOWED_ROOT_FILES, buildZipBuffer(), collectSafeFiles(), crc32(), CRC_TABLE, createProjectZipArchive(), ZipEntry

### Community 31 - "Angular Serve & Proxy Targets"
Cohesion: 0.20
Nodes (10): serve, production, proxyConfig, budgets, buildTarget, outputHashing, builder, configurations (+2 more)

### Community 32 - "DoozAdsPlugin.java"
Cohesion: 0.09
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
Cohesion: 0.13
Nodes (18): AVATAR_IDS, CARTOON_AVATARS, CartoonAvatar, cartoonAvatarUrl(), gravatarUrl(), hashGravatarEmail(), isSafeCustomAvatarDataUrl(), MAX_CUSTOM_AVATAR_BYTES (+10 more)

### Community 43 - "Angular Lint & Test Architects"
Cohesion: 0.29
Nodes (7): architect, lint, test, builder, options, lintFilePatterns, builder

### Community 46 - "Angular App Project Metadata"
Cohesion: 0.33
Nodes (6): prefix, projectType, root, schematics, sourceRoot, app

### Community 52 - "coach-review.ts"
Cohesion: 0.33
Nodes (3): CoachReview, MorrisLesson, MorrisAiDecision

### Community 54 - "@fontsource/material-icons@^5.2.0"
Cohesion: 0.33
Nodes (4): @fontsource/material-icons@^5.2.0, @types/ws@^8.18.2, @fontsource/material-icons, @types/ws

### Community 55 - "LanSession"
Cohesion: 0.19
Nodes (4): LanPlugin, LanSession, ClientWsMessage, OnlineRoomManager

### Community 57 - "dooz.types.ts"
Cohesion: 0.11
Nodes (22): BoardColorTokens, ColorSwatch, CURATED_COLOR_SWATCHES, getDefaultPieceHex(), hexToRgb(), hexToRgba(), mixHex(), normalizeHex() (+14 more)

### Community 58 - "PlayTimerService"
Cohesion: 0.11
Nodes (5): clampMinutes(), defaultSettings(), emptySessionStats(), hashPin(), PlayTimerService

### Community 59 - "app.spec.ts"
Cohesion: 0.09
Nodes (12): AdiveryAds, AdiveryPlugin, plugin, RewardedAdStatus, NATIVE_TWELVE_BILLING, Operation, plugin, native (+4 more)

### Community 68 - "dooz-history-panel.ts"
Cohesion: 0.15
Nodes (10): DOOZ_BENEFITS, DoozBenefit, DoozHistoryPanel, HISTORY_ERAS, HistoryEra, VARIANT_EVOLUTION, VariantEvolution, QuickEmote (+2 more)

### Community 69 - "online-client.ts"
Cohesion: 0.12
Nodes (13): bytes(), checkLanStatus(), lanAvailable(), LanNetworkStatus, LanSettingsTarget, LocalEndpoint, LocalInvite, openLanSettings() (+5 more)

### Community 70 - "play-timer.spec.ts"
Cohesion: 0.05
Nodes (14): PLAY_TIMER_CONFIG, PlayTimerConfigShape, PlayTimerPreset, TimerBackgroundBehavior, TimerEndBehavior, PlayTimerModal, PlayTimerNotifier, PlayTimerSettings (+6 more)

### Community 71 - "PlayTimerNotifyPlugin.java"
Cohesion: 0.09
Nodes (3): PlayTimerNotifyPlugin, PlayTimerNotifyReceiver, DoozBillingPlugin

### Community 76 - "app.ts"
Cohesion: 0.11
Nodes (24): @angular/forms, ASSIST_WARNING_KEYS, AssistAction, HomeTab, QaActionId, CameraPreset, AiStarterMode, ENVIRONMENT_THEMES (+16 more)

### Community 78 - "@angular/router"
Cohesion: 0.50
Nodes (3): @angular/router@^21.0.0, @angular/router, routes

### Community 80 - "online-server.test.mjs"
Cohesion: 0.14
Nodes (3): nextMessage(), output, tracks

### Community 84 - "@capacitor/cli"
Cohesion: 0.50
Nodes (3): config, @capacitor/cli@^8.0.0, @capacitor/cli

## Knowledge Gaps
- **3 isolated node(s):** `OFFER`, `PURCHASE`, `RESTORE`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 472 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **33 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `@angular/core` connect `app.config.ts` to `NPM Runtime Dependencies`, `device-storage.ts`, `dooz-history-panel.ts`, `store.service.ts`, `NPM DevDependencies & Tooling`, `avatar.ts`, `play-timer.spec.ts`, `app.ts`, `store-panel.ts`, `DeviceStorage`, `coach-review.ts`, `SoundFx WebAudio Synthesizer`, `app.ts`, `dooz.types.ts`, `app.spec.ts`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **What connects `OFFER`, `PURCHASE`, `RESTORE` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `morris-engine.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08985507246376812 - nodes in this community are weakly interconnected._
- **Why does `App` connect `App` to `morris-engine.ts`, `OnlineClient`, `online-client.ts`, `store.service.ts`, `RoundRecord`, `app.ts`, `store-panel.ts`, `dooz-engine.ts`, `.onNativeBack`, `.resetRoundState`, `.startGame`, `parseLanInvite`, `app.ts`, `app.spec.ts`, `.onNativeBack`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Should `OnlineClient` be split into smaller, more focused modules?**
  _Cohesion score 0.1354679802955665 - nodes in this community are weakly interconnected._
- **Why does `SoundFx` connect `SoundFx WebAudio Synthesizer` to `dooz.types.ts`, `app.ts`, `store-panel.ts`, `app.ts`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Should `NPM Runtime Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._