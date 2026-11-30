# Graph Report - dooz-project  (2026-11-30)

## Corpus Check
- 118 files · ~108,199 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 22 file(s) not represented in the graph (top: .xml 12, (none) 4, .properties 2)

## Summary
- 1387 nodes · 3437 edges · 89 communities (54 shown, 35 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 36 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a631f56b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- room-coordinator.ts
- RoomCoordinator
- NPM Runtime Dependencies
- device-storage.ts
- dooz-engine.ts
- Android LAN Framing & Unit Tests
- NPM DevDependencies & Tooling
- App
- Android Store Billing Actions
- PlayerStats
- OnlineClient (WS & LAN State)
- daily-challenge.ts
- Android TCP LAN Transport Plugin
- Android Wi-Fi IP & Subnet Resolver
- Avatar System & Gravatar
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
- StoreItem
- Angular SSR Config & Routes
- Project Source ZIP Allowlist Exporter
- Angular Serve & Proxy Targets
- color-palette-picker.ts
- Dooz 2D 3x3 Board Component
- Angular Workspace Root Config
- Angular Build Configurations
- Angular SSR Build Options
- Capacitor Mobile Build Budget
- Project Settings & Env Overrides
- CoinService
- store.service.ts
- DailyChallenge
- ChoiceSheet Bottom-Sheet UI
- Angular Lint & Test Architects
- Three.js 3D Stage Component
- Android MainActivity Plugin Registry
- Angular App Project Metadata
- lan-session.spec.ts
- coach-review.ts
- RivalryStore Atomic Persistence
- Capacitor CLI Config
- PlayerProfile
- StoreService
- i18n.ts
- ProfilePanel
- dooz-3d-stage.ts
- PlayTimerService
- avatar-pack-100.ts
- dooz-history-panel.ts
- server-rivalries.ts
- @angular/core
- online-client.ts
- play-timer.spec.ts
- PlayTimerNotifyPlugin.java
- LanSession
- DeviceStorage
- PlayTimerModal
- build-mobile.mjs
- RoundRecord
- Action
- MorrisBoard
- createSharedMemFs
- morris-engine.ts
- store.service.ts
- item-catalog.ts
- player-score.ts
- parseLanInvite
- createInitialMorrisState
- CameraPreset
- RivalryPanel

## God Nodes (most connected - your core abstractions)
1. `App` - 112 edges
2. `@angular/core` - 53 edges
3. `PlayTimerService` - 43 edges
4. `StoreService` - 40 edges
5. `Player` - 40 edges
6. `PlayerStats` - 35 edges
7. `DeviceStorage` - 34 edges
8. `OnlineClient` - 34 edges
9. `GameVariant` - 33 edges
10. `getOpponent()` - 30 edges

## Surprising Connections (you probably didn't know these)
- `AppliedMove` --references--> `CellValue`  [EXTRACTED]
  src/app/game/dooz-engine.ts → src/app/game/dooz.types.ts
- `createPreviewMorrisState()` --calls--> `createInitialMorrisState()`  [EXTRACTED]
  src/app/app.ts → src/app/game/morris-engine.ts
- `App` --references--> `CellValue`  [EXTRACTED]
  src/app/app.ts → src/app/game/dooz.types.ts
- `App` --references--> `WinResult`  [EXTRACTED]
  src/app/app.ts → src/app/game/dooz.types.ts
- `App` --references--> `MorrisState`  [EXTRACTED]
  src/app/app.ts → src/app/game/morris.types.ts

## Import Cycles
- None detected.

## Communities (89 total, 35 thin omitted)

### Community 0 - "room-coordinator.ts"
Cohesion: 0.15
Nodes (33): PlayerAvatar, AiStarterMode, BoardRule, CellValue, ENVIRONMENT_THEMES, EnvironmentTheme, GameMode, GameState (+25 more)

### Community 1 - "RoomCoordinator"
Cohesion: 0.19
Nodes (8): createEmptyBoard(), generateRoomCode(), randomHex(), RoomCoordinator, RoomIdentityStore, sanitizePlayerName(), sanitizeRoomCode(), sendJson()

### Community 3 - "NPM Runtime Dependencies"
Cohesion: 0.06
Nodes (45): dependencies, @angular/cdk@^21.0.0, @angular/common@^21.0.0, @angular/compiler@^21.0.0, @angular/core@^21.0.0, @angular/forms@^21.0.0, @angular/material@^21.0.0, @angular/platform-server@^21.0.0 (+37 more)

### Community 4 - "device-storage.ts"
Cohesion: 0.15
Nodes (16): @capacitor/preferences@^8.0.0, @capacitor/preferences, AppLogEntry, FILE_PATH_BY_GROUP, FILE_STORAGE, FileStoragePlugin, GROUP_KEYS, GROUPS (+8 more)

### Community 5 - "dooz-engine.ts"
Cohesion: 0.16
Nodes (27): BotDefinition, personalityMove(), win(), AppliedMove, applyMove(), checkWinner(), chooseAiMove(), evaluateBoardHeuristic() (+19 more)

### Community 6 - "Android LAN Framing & Unit Tests"
Cohesion: 0.11
Nodes (4): ExampleInstrumentedTest, LanFrames, ExampleUnitTest, LanFramesTest

### Community 7 - "NPM DevDependencies & Tooling"
Cohesion: 0.08
Nodes (25): devDependencies, @angular/build@^21.0.0, @angular/cli@^21.0.0, @angular/compiler-cli@^21.0.0, cross-env@^10.1.0, jsdom@^27.0.0, postcss@^8.5.3, tailwindcss@^4.1.12 (+17 more)

### Community 12 - "daily-challenge.ts"
Cohesion: 0.16
Nodes (5): @angular/forms, challengeCode(), ShareCard, I18n, MESSAGES

### Community 14 - "Android Wi-Fi IP & Subnet Resolver"
Cohesion: 0.15
Nodes (3): LanAddresses, WifiLink, LanAddressesTest

### Community 15 - "Avatar System & Gravatar"
Cohesion: 0.17
Nodes (14): AVATAR_ART_DIR, AVATAR_SVG_DIR, CARTOON_AVATARS, cartoonAvatarUrl(), gravatarUrl(), hashGravatarEmail(), isSafeCustomAvatarDataUrl(), LEGACY_CARTOON_AVATARS (+6 more)

### Community 17 - "TwelveBilling"
Cohesion: 0.13
Nodes (7): NATIVE_TWELVE_BILLING, Operation, plugin, native, TwelveBilling, TwelveBillingPlugin, TwelveStoreStatus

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
Cohesion: 0.22
Nodes (3): initial(), PlayerJourney, MatchOutcome

### Community 26 - "TypeScript Compiler Config"
Cohesion: 0.14
Nodes (13): compilerOptions, allowJs, esModuleInterop, module, moduleResolution, noEmitOnError, outDir, rootDir (+5 more)

### Community 27 - "ESLint Configuration"
Cohesion: 0.17
Nodes (10): angular, {defineConfig}, eslint, tseslint, angular-eslint@21.1.0, eslint@^9.39.1, typescript-eslint@8.47.0, angular-eslint (+2 more)

### Community 28 - "StoreItem"
Cohesion: 0.13
Nodes (5): CartoonAvatar, ItemCategory, ItemTier, StoreItem, StorePanel

### Community 29 - "Angular SSR Config & Routes"
Cohesion: 0.16
Nodes (11): @angular/platform-browser@^21.0.0, @angular/router@^21.0.0, @angular/ssr@^21.0.0, @angular/platform-browser, @angular/router, @angular/ssr, appConfig, config (+3 more)

### Community 30 - "Project Source ZIP Allowlist Exporter"
Cohesion: 0.27
Nodes (8): ALLOWED_DIRS, ALLOWED_ROOT_FILES, buildZipBuffer(), collectSafeFiles(), crc32(), CRC_TABLE, createProjectZipArchive(), ZipEntry

### Community 31 - "Angular Serve & Proxy Targets"
Cohesion: 0.20
Nodes (10): serve, production, proxyConfig, budgets, buildTarget, outputHashing, builder, configurations (+2 more)

### Community 32 - "color-palette-picker.ts"
Cohesion: 0.17
Nodes (4): CURATED_COLOR_SWATCHES, getDefaultPieceHex(), ColorPalettePicker, PaletteTarget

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
Cohesion: 0.12
Nodes (11): CloudSyncAdapter, CoinPackBillingAdapter, CoinService, CoinTransaction, CoinWalletState, daysBetweenIso(), emptyWallet(), fnv1aHex() (+3 more)

### Community 40 - "store.service.ts"
Cohesion: 0.21
Nodes (12): BOTS, ECONOMY_CONFIG, StarRating, calculateBotWinReward(), calculateTotalPoolByMode(), sum(), getStarRate(), getStarsForAssists() (+4 more)

### Community 43 - "Angular Lint & Test Architects"
Cohesion: 0.29
Nodes (7): architect, lint, test, builder, options, lintFilePatterns, builder

### Community 46 - "Angular App Project Metadata"
Cohesion: 0.33
Nodes (6): prefix, projectType, root, schematics, sourceRoot, app

### Community 47 - "lan-session.spec.ts"
Cohesion: 0.16
Nodes (3): Event, LocalTestTransport, pairedSessions()

### Community 48 - "coach-review.ts"
Cohesion: 0.14
Nodes (11): CoachReview, MorrisLesson, MorrisAiDecision, MorrisSearchPosition, MorrisEdge, MorrisMill, MorrisNodeCoord, MorrisSnapshot (+3 more)

### Community 51 - "Capacitor CLI Config"
Cohesion: 0.50
Nodes (3): config, @capacitor/cli@^8.0.0, @capacitor/cli

### Community 54 - "StoreService"
Cohesion: 0.12
Nodes (6): emptyVariantRecords(), fnv1aHex(), hashQaPass(), initialStoreState(), signStoreState(), StoreService

### Community 55 - "i18n.ts"
Cohesion: 0.13
Nodes (11): PlaySessionSummary, PLAY_TIMER_CONFIG, PlayTimerConfigShape, PlayTimerPreset, PlayTimerRing, PlayerDashboard, Language, TITLES (+3 more)

### Community 57 - "dooz-3d-stage.ts"
Cohesion: 0.16
Nodes (20): BoardColorTokens, ColorSwatch, hexToRgb(), hexToRgba(), mixHex(), normalizeHex(), PieceShades, relativeLuminance() (+12 more)

### Community 58 - "PlayTimerService"
Cohesion: 0.11
Nodes (5): clampMinutes(), defaultSettings(), emptySessionStats(), hashPin(), PlayTimerService

### Community 60 - "avatar-pack-100.ts"
Cohesion: 0.14
Nodes (19): AVATAR_PACK_100, AvatarPackEntry, CATS, KINDS, PACK_AVATAR_IDS, PACK_MAP, RAW_PACK, renderAccessory() (+11 more)

### Community 66 - "dooz-history-panel.ts"
Cohesion: 0.17
Nodes (9): DoozHistoryPanel, HISTORY_ERAS, HistoryEra, VARIANT_EVOLUTION, EnvironmentOption, QuickEmote, AdSlotComponent, AdSlotVariant (+1 more)

### Community 67 - "server-rivalries.ts"
Cohesion: 0.29
Nodes (4): GuestIdentity, Journal, Meeting, Rivalry

### Community 68 - "@angular/core"
Cohesion: 0.27
Nodes (7): @angular/common, @angular/core, PersistedPlayTimer, PlayTimerStatus, SessionSummaryStats, TimerRingPhase, PersistentStats

### Community 69 - "online-client.ts"
Cohesion: 0.14
Nodes (11): bytes(), checkLanStatus(), lanAvailable(), LanNetworkStatus, LocalEndpoint, LocalInvite, openLanSettings(), PeerEvent (+3 more)

### Community 70 - "play-timer.spec.ts"
Cohesion: 0.06
Nodes (10): NativePlayTimerNotify, PLAY_TIMER_NOTIFY_PLUGIN, PlayTimerNotifier, PlayTimerNotifyPlugin, TIMER_CLOCK, TimerClockAdapter, createClock(), FakeNotifier (+2 more)

### Community 72 - "LanSession"
Cohesion: 0.19
Nodes (3): LanPlugin, LanSession, ClientWsMessage

### Community 74 - "PlayTimerModal"
Cohesion: 0.16
Nodes (4): TimerBackgroundBehavior, TimerEndBehavior, PlayTimerModal, PlayTimerSettings

### Community 75 - "build-mobile.mjs"
Cohesion: 0.29
Nodes (4): build, envFile, root, settings

### Community 77 - "Action"
Cohesion: 0.50
Nodes (4): Action, OFFER, PURCHASE, RESTORE

### Community 80 - "morris-engine.ts"
Cohesion: 0.14
Nodes (31): personalityMorris(), SEARCH_BY_BOT, reviewMorris(), ADJACENCY_NINE, ADJACENCY_TWELVE, applyDecision(), applyMorrisMove(), applyMorrisPlace() (+23 more)

### Community 81 - "store.service.ts"
Cohesion: 0.17
Nodes (13): BotId, getBotById(), VariantEvolution, GameVariant, EconomyConfigShape, BotRoster, JourneyPanel, BADGES (+5 more)

### Community 82 - "item-catalog.ts"
Cohesion: 0.15
Nodes (7): AvatarPackCategory, ItemCatalog, ItemPaletteSpec, PACK_STARTER_AVATARS, PACK_THEME_LABELS, STORE_ITEMS, UnlockCondition

### Community 83 - "player-score.ts"
Cohesion: 0.33
Nodes (5): COINS_PER_ROUND, count(), MatchResult, PlayerRecord, restoreRecord()

### Community 86 - "createInitialMorrisState"
Cohesion: 0.67
Nodes (3): createPreviewMorrisState(), createInitialMorrisState(), getInitialPieceCount()

## Knowledge Gaps
- **3 isolated node(s):** `OFFER`, `PURCHASE`, `RESTORE`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 425 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **35 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `App` connect `App` to `room-coordinator.ts`, `.onWindowKeyDown`, `dooz-engine.ts`, `morris-engine.ts`, `coach-review.ts`, `parseLanInvite`, `.resetRoundState`, `.startGame`, `.stopReplayAutoPlay`, `CameraPreset`, `.onNativeBack`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **What connects `OFFER`, `PURCHASE`, `RESTORE` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `room-coordinator.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14750290360046459 - nodes in this community are weakly interconnected._
- **Why does `@angular/core` connect `@angular/core` to `room-coordinator.ts`, `color-palette-picker.ts`, `dooz-history-panel.ts`, `NPM Runtime Dependencies`, `device-storage.ts`, `play-timer.spec.ts`, `CoinService`, `store.service.ts`, `daily-challenge.ts`, `Avatar System & Gravatar`, `coach-review.ts`, `store.service.ts`, `item-catalog.ts`, `runtime-config.ts`, `TwelveBilling`, `i18n.ts`, `dooz-3d-stage.ts`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Should `NPM Runtime Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06183574879227053 - nodes in this community are weakly interconnected._
- **Why does `PlayTimerService` connect `PlayTimerService` to `room-coordinator.ts`, `@angular/core`, `play-timer.spec.ts`, `i18n.ts`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `Android LAN Framing & Unit Tests` be split into smaller, more focused modules?**
  _Cohesion score 0.10574712643678161 - nodes in this community are weakly interconnected._