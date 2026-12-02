# Graph Report - dooz-project  (2026-12-02)

## Corpus Check
- 119 files · ~112,974 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 22 file(s) not represented in the graph (top: .xml 12, (none) 4, .properties 2)

## Summary
- 1417 nodes · 3510 edges · 86 communities (47 shown, 39 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 36 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8a573b95`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- room-coordinator.ts
- OnlineClient
- NPM Runtime Dependencies
- device-storage.ts
- dooz-engine.ts
- Android LAN Framing & Unit Tests
- NPM DevDependencies & Tooling
- App
- Android Store Billing Actions
- PlayerStats
- RoomCoordinator
- LanSession
- Android TCP LAN Transport Plugin
- Android Wi-Fi IP & Subnet Resolver
- avatar.ts
- TwelveBilling
- runtime-config.ts
- Express SSR & WebSocket Server
- SoundFx WebAudio Synthesizer
- PlayTimerNotifyPlugin
- NPM Scripts & Workflows
- online-server.test.mjs
- PlayerJourney
- TypeScript Compiler Config
- ESLint Configuration
- share-card.ts
- Angular SSR Config & Routes
- Project Source ZIP Allowlist Exporter
- Angular Serve & Proxy Targets
- morris-engine.ts
- Dooz 2D 3x3 Board Component
- Angular Workspace Root Config
- Angular Build Configurations
- Angular SSR Build Options
- Capacitor Mobile Build Budget
- Project Settings & Env Overrides
- CoinService
- store.service.ts
- ColorPalettePicker
- ChoiceSheet Bottom-Sheet UI
- Angular Lint & Test Architects
- Three.js 3D Stage Component
- Android MainActivity Plugin Registry
- Angular App Project Metadata
- lan-session.spec.ts
- twelve-billing.ts
- RivalryStore Atomic Persistence
- Capacitor CLI Config
- StoreService
- @angular/core
- ProfilePanel
- i18n.ts
- PlayTimerService
- .setDurationInMatch
- GameVariant
- server-rivalries.ts
- play-timer.service.ts
- online-client.ts
- play-timer.spec.ts
- PlayTimerNotifyPlugin.java
- play-timer-notifier.ts
- I18n
- PlayTimerModal
- player-score.ts
- app.ts
- Action
- dooz-3d-stage.ts
- .setParentPin
- build-mobile.mjs
- parseLanInvite
- CoachReview
- AppModals
- PlayerDashboard

## God Nodes (most connected - your core abstractions)
1. `App` - 127 edges
2. `@angular/core` - 54 edges
3. `PlayTimerService` - 43 edges
4. `StoreService` - 43 edges
5. `Player` - 40 edges
6. `PlayerStats` - 38 edges
7. `DeviceStorage` - 34 edges
8. `OnlineClient` - 34 edges
9. `GameVariant` - 33 edges
10. `RoomCoordinator` - 29 edges

## Surprising Connections (you probably didn't know these)
- `MorrisSearchPosition` --references--> `MorrisState`  [EXTRACTED]
  src/app/game/morris-engine.ts → src/app/game/morris.types.ts
- `VariantEvolution` --references--> `GameVariant`  [EXTRACTED]
  src/app/game/dooz-history-panel.ts → src/app/game/dooz.types.ts
- `AppliedMove` --references--> `CellValue`  [EXTRACTED]
  src/app/game/dooz-engine.ts → src/app/game/dooz.types.ts
- `createPreviewMorrisState()` --calls--> `createInitialMorrisState()`  [EXTRACTED]
  src/app/app.ts → src/app/game/morris-engine.ts
- `App` --references--> `CellValue`  [EXTRACTED]
  src/app/app.ts → src/app/game/dooz.types.ts

## Import Cycles
- None detected.

## Communities (86 total, 39 thin omitted)

### Community 0 - "room-coordinator.ts"
Cohesion: 0.18
Nodes (23): PlayerAvatar, BoardRule, CellValue, Player, QuickEmoteId, ScoreBoard, TurnTimeLimit, WinResult (+15 more)

### Community 3 - "NPM Runtime Dependencies"
Cohesion: 0.07
Nodes (41): dependencies, @angular/cdk@^21.0.0, @angular/common@^21.0.0, @angular/compiler@^21.0.0, @angular/core@^21.0.0, @angular/forms@^21.0.0, @angular/material@^21.0.0, @angular/platform-server@^21.0.0 (+33 more)

### Community 4 - "device-storage.ts"
Cohesion: 0.09
Nodes (18): @capacitor/preferences@^8.0.0, @capacitor/preferences, AppLogEntry, DeviceStorage, FILE_PATH_BY_GROUP, FILE_STORAGE, FileStoragePlugin, GROUP_KEYS (+10 more)

### Community 5 - "dooz-engine.ts"
Cohesion: 0.15
Nodes (25): personalityMove(), win(), DailyChallenge, AppliedMove, applyMove(), checkWinner(), chooseAiMove(), evaluateBoardHeuristic() (+17 more)

### Community 6 - "Android LAN Framing & Unit Tests"
Cohesion: 0.11
Nodes (4): ExampleInstrumentedTest, LanFrames, ExampleUnitTest, LanFramesTest

### Community 7 - "NPM DevDependencies & Tooling"
Cohesion: 0.08
Nodes (25): devDependencies, @angular/build@^21.0.0, @angular/cli@^21.0.0, @angular/compiler-cli@^21.0.0, cross-env@^10.1.0, jsdom@^27.0.0, postcss@^8.5.3, tailwindcss@^4.1.12 (+17 more)

### Community 11 - "RoomCoordinator"
Cohesion: 0.18
Nodes (7): createEmptyBoard(), generateRoomCode(), RoomCoordinator, RoomIdentityStore, sanitizePlayerName(), sanitizeRoomCode(), sendJson()

### Community 12 - "LanSession"
Cohesion: 0.15
Nodes (7): bytes(), LanPlugin, LanSession, Event, pairedSessions(), ClientWsMessage, randomHex()

### Community 14 - "Android Wi-Fi IP & Subnet Resolver"
Cohesion: 0.15
Nodes (3): LanAddresses, WifiLink, LanAddressesTest

### Community 15 - "avatar.ts"
Cohesion: 0.07
Nodes (34): AVATAR_ART_DIR, AVATAR_SVG_DIR, CARTOON_AVATARS, cartoonAvatarUrl(), gravatarUrl(), hashGravatarEmail(), isSafeCustomAvatarDataUrl(), LEGACY_CARTOON_AVATARS (+26 more)

### Community 18 - "runtime-config.ts"
Cohesion: 0.17
Nodes (6): @capacitor/core@^8.6.3, @capacitor/core, TestSocket, onlineSocketUrl(), RuntimeConfig, serverOrigin()

### Community 19 - "Express SSR & WebSocket Server"
Cohesion: 0.15
Nodes (12): rooms, server, settings, origin(), publicRuntimeSettings(), angularApp, app, browserDistFolder (+4 more)

### Community 23 - "NPM Scripts & Workflows"
Cohesion: 0.13
Nodes (15): scripts, android:init, android:open, android:sync, build, build:mobile, dev, lint (+7 more)

### Community 24 - "online-server.test.mjs"
Cohesion: 0.13
Nodes (5): nextMessage(), compile, online, root, { webPort }

### Community 25 - "PlayerJourney"
Cohesion: 0.13
Nodes (8): BotRoster, JourneyPanel, tehranDay(), BADGES, DailyResult, initial(), PlayerJourney, MatchOutcome

### Community 26 - "TypeScript Compiler Config"
Cohesion: 0.14
Nodes (13): compilerOptions, allowJs, esModuleInterop, module, moduleResolution, noEmitOnError, outDir, rootDir (+5 more)

### Community 27 - "ESLint Configuration"
Cohesion: 0.17
Nodes (10): angular, {defineConfig}, eslint, tseslint, angular-eslint@21.1.0, eslint@^9.39.1, typescript-eslint@8.47.0, angular-eslint (+2 more)

### Community 28 - "share-card.ts"
Cohesion: 0.25
Nodes (6): @capacitor/filesystem@^8.0.0, @capacitor/share@^8.0.0, @capacitor/filesystem, @capacitor/share, challengeCode(), ShareCard

### Community 29 - "Angular SSR Config & Routes"
Cohesion: 0.16
Nodes (11): @angular/platform-browser@^21.0.0, @angular/router@^21.0.0, @angular/ssr@^21.0.0, @angular/platform-browser, @angular/router, @angular/ssr, appConfig, config (+3 more)

### Community 30 - "Project Source ZIP Allowlist Exporter"
Cohesion: 0.27
Nodes (8): ALLOWED_DIRS, ALLOWED_ROOT_FILES, buildZipBuffer(), collectSafeFiles(), crc32(), CRC_TABLE, createProjectZipArchive(), ZipEntry

### Community 31 - "Angular Serve & Proxy Targets"
Cohesion: 0.20
Nodes (10): serve, production, proxyConfig, budgets, buildTarget, outputHashing, builder, configurations (+2 more)

### Community 32 - "morris-engine.ts"
Cohesion: 0.12
Nodes (33): createPreviewMorrisState(), reviewMorris(), ADJACENCY_NINE, ADJACENCY_TWELVE, applyDecision(), applyMorrisMove(), applyMorrisPlace(), applyMorrisRemove() (+25 more)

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
Cohesion: 0.10
Nodes (11): CloudSyncAdapter, CoinPackBillingAdapter, CoinService, CoinTransaction, CoinWalletState, daysBetweenIso(), emptyWallet(), fnv1aHex() (+3 more)

### Community 40 - "store.service.ts"
Cohesion: 0.12
Nodes (21): @angular/common, CartoonAvatar, BOTS, SEARCH_BY_BOT, ECONOMY_CONFIG, ItemTier, StarRating, ItemCatalog (+13 more)

### Community 43 - "Angular Lint & Test Architects"
Cohesion: 0.29
Nodes (7): architect, lint, test, builder, options, lintFilePatterns, builder

### Community 46 - "Angular App Project Metadata"
Cohesion: 0.33
Nodes (6): prefix, projectType, root, schematics, sourceRoot, app

### Community 48 - "twelve-billing.ts"
Cohesion: 0.38
Nodes (5): NATIVE_TWELVE_BILLING, Operation, plugin, native, TwelveStoreStatus

### Community 51 - "Capacitor CLI Config"
Cohesion: 0.50
Nodes (3): config, @capacitor/cli@^8.0.0, @capacitor/cli

### Community 54 - "StoreService"
Cohesion: 0.07
Nodes (11): ItemCategory, StoreItem, StorePanel, deriveNineLevelFromRecords(), emptyVariantRecords(), fnv1aHex(), hashQaPass(), initialStoreState() (+3 more)

### Community 55 - "@angular/core"
Cohesion: 0.11
Nodes (18): @angular/core, @angular/forms, QaActionId, DoozHistoryPanel, HISTORY_ERAS, HistoryEra, VARIANT_EVOLUTION, VariantEvolution (+10 more)

### Community 57 - "i18n.ts"
Cohesion: 0.12
Nodes (24): BoardColorTokens, ColorSwatch, CURATED_COLOR_SWATCHES, getDefaultPieceHex(), hexToRgb(), hexToRgba(), mixHex(), normalizeHex() (+16 more)

### Community 66 - "GameVariant"
Cohesion: 0.17
Nodes (10): BotId, getBotById(), GameVariant, EconomyConfigShape, Journey, calculateTotalPoolByMode(), sum(), getBotModeMaxCoins() (+2 more)

### Community 67 - "server-rivalries.ts"
Cohesion: 0.29
Nodes (4): GuestIdentity, Journal, Meeting, Rivalry

### Community 68 - "play-timer.service.ts"
Cohesion: 0.17
Nodes (10): PlayTimerConfigShape, PlayTimerPreset, TimerBackgroundBehavior, TimerEndBehavior, emptySessionStats(), PersistedPlayTimer, PlayTimerSettings, PlayTimerStatus (+2 more)

### Community 69 - "online-client.ts"
Cohesion: 0.14
Nodes (11): checkLanStatus(), lanAvailable(), LanNetworkStatus, LanSettingsTarget, LocalEndpoint, LocalInvite, openLanSettings(), PeerEvent (+3 more)

### Community 70 - "play-timer.spec.ts"
Cohesion: 0.10
Nodes (6): TIMER_CLOCK, TimerClockAdapter, createClock(), FakeNotifier, MemoryStorage, setup()

### Community 72 - "play-timer-notifier.ts"
Cohesion: 0.14
Nodes (4): NativePlayTimerNotify, PLAY_TIMER_NOTIFY_PLUGIN, PlayTimerNotifier, PlayTimerNotifyPlugin

### Community 75 - "player-score.ts"
Cohesion: 0.29
Nodes (6): COINS_PER_ROUND, count(), emptyRecord(), MatchResult, PlayerRecord, restoreRecord()

### Community 76 - "app.ts"
Cohesion: 0.10
Nodes (20): AssistAction, HomeTab, BotDefinition, personalityMorris(), CameraPreset, Difficulty, ENVIRONMENT_THEMES, EnvironmentTheme (+12 more)

### Community 77 - "Action"
Cohesion: 0.50
Nodes (4): Action, OFFER, PURCHASE, RESTORE

### Community 78 - "dooz-3d-stage.ts"
Cohesion: 0.15
Nodes (11): MorrisLesson, MorrisBoard, getMorrisEdges(), MORRIS_NODES, MorrisAiDecision, MorrisEdge, MorrisMill, MorrisNodeCoord (+3 more)

### Community 80 - "build-mobile.mjs"
Cohesion: 0.29
Nodes (4): build, envFile, root, settings

## Knowledge Gaps
- **3 isolated node(s):** `OFFER`, `PURCHASE`, `RESTORE`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 430 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **39 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `App` connect `App` to `room-coordinator.ts`, `morris-engine.ts`, `.onWindowKeyDown`, `GameVariant`, `dooz-engine.ts`, `online-client.ts`, `PlayerStats`, `app.ts`, `.applyAssist`, `parseLanInvite`, `.onNativeBack`, `.resetRoundState`, `.startGame`, `StoreService`, `.exitReplay`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **What connects `OFFER`, `PURCHASE`, `RESTORE` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `NPM Runtime Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06736353077816493 - nodes in this community are weakly interconnected._
- **Why does `@angular/core` connect `@angular/core` to `room-coordinator.ts`, `NPM Runtime Dependencies`, `device-storage.ts`, `play-timer.service.ts`, `play-timer.spec.ts`, `CoinService`, `store.service.ts`, `play-timer-notifier.ts`, `app.ts`, `dooz-3d-stage.ts`, `avatar.ts`, `twelve-billing.ts`, `runtime-config.ts`, `i18n.ts`, `share-card.ts`, `Angular SSR Config & Routes`, `PlayerJourney`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `device-storage.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0858974358974359 - nodes in this community are weakly interconnected._
- **Why does `PlayTimerService` connect `PlayTimerService` to `play-timer.service.ts`, `play-timer.spec.ts`, `app.ts`, `.setParentPin`, `@angular/core`, `i18n.ts`, `.setDurationInMatch`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `dooz-engine.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.145748987854251 - nodes in this community are weakly interconnected._