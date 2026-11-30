# Graph Report - dooz-project  (2026-11-30)

## Corpus Check
- 118 files · ~107,297 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 22 file(s) not represented in the graph (top: .xml 12, (none) 4, .properties 2)

## Summary
- 1379 nodes · 3418 edges · 89 communities (50 shown, 39 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 36 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7e819ff1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- room-coordinator.ts
- RoomCoordinator
- coin.service.ts
- NPM Runtime Dependencies
- device-storage.ts
- morris-engine.ts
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
- build-mobile.mjs
- PlayerJourney
- TypeScript Compiler Config
- ESLint Configuration
- item-catalog.ts
- Angular SSR Config & Routes
- Project Source ZIP Allowlist Exporter
- Angular Serve & Proxy Targets
- Dooz 2D 3x3 Board Component
- Angular Workspace Root Config
- Angular Build Configurations
- Angular SSR Build Options
- Capacitor Mobile Build Budget
- Project Settings & Env Overrides
- CoinService
- store.service.ts
- server-rivalries.ts
- ChoiceSheet Bottom-Sheet UI
- Angular Lint & Test Architects
- Three.js 3D Stage Component
- Android MainActivity Plugin Registry
- Angular App Project Metadata
- lan-session.spec.ts
- dooz-3d-stage.ts
- RivalryStore Atomic Persistence
- Capacitor CLI Config
- StoreService
- @angular/core
- ProfilePanel
- color-palette.ts
- PlayTimerService
- app.ts
- avatar-pack-100.ts
- dooz-history-panel.ts
- online-server.test.mjs
- play-timer.service.ts
- online-client.ts
- play-timer.spec.ts
- PlayTimerNotifyPlugin.java
- LanSession
- DeviceStorage
- PlayTimerModal
- play-timer-notifier.ts
- store.service.ts
- Action
- BotRoster
- createSharedMemFs
- applyMorrisMove
- BotId
- .setParentPin
- .toDto
- parseLanInvite
- PlayerDashboard
- PlaySessionSummary
- PlayTimerRing
- RivalryPanel

## God Nodes (most connected - your core abstractions)
1. `App` - 111 edges
2. `@angular/core` - 53 edges
3. `PlayTimerService` - 43 edges
4. `StoreService` - 40 edges
5. `Player` - 39 edges
6. `PlayerStats` - 35 edges
7. `DeviceStorage` - 34 edges
8. `OnlineClient` - 34 edges
9. `GameVariant` - 33 edges
10. `getOpponent()` - 30 edges

## Surprising Connections (you probably didn't know these)
- `MorrisSearchPosition` --references--> `MorrisState`  [EXTRACTED]
  src/app/game/morris-engine.ts → src/app/game/morris.types.ts
- `VariantEvolution` --references--> `GameVariant`  [EXTRACTED]
  src/app/game/dooz-history-panel.ts → src/app/game/dooz.types.ts
- `EconomyConfigShape` --references--> `GameVariant`  [EXTRACTED]
  src/app/game/economy.config.ts → src/app/game/dooz.types.ts
- `StoreProgressState` --references--> `GameVariant`  [EXTRACTED]
  src/app/game/store.service.ts → src/app/game/dooz.types.ts
- `createPreviewMorrisState()` --calls--> `createInitialMorrisState()`  [EXTRACTED]
  src/app/app.ts → src/app/game/morris-engine.ts

## Import Cycles
- None detected.

## Communities (89 total, 39 thin omitted)

### Community 0 - "room-coordinator.ts"
Cohesion: 0.17
Nodes (22): PlayerAvatar, BoardRule, GameVariant, Player, ScoreBoard, TurnTimeLimit, WinResult, MorrisSnapshot (+14 more)

### Community 1 - "RoomCoordinator"
Cohesion: 0.23
Nodes (7): createEmptyBoard(), generateRoomCode(), randomHex(), RoomCoordinator, sanitizePlayerName(), sanitizeRoomCode(), sendJson()

### Community 2 - "coin.service.ts"
Cohesion: 0.14
Nodes (7): CloudSyncAdapter, CoinPackBillingAdapter, CoinTransaction, CoinWalletState, daysBetweenIso(), fnv1aHex(), RewardedAdAdapter

### Community 3 - "NPM Runtime Dependencies"
Cohesion: 0.06
Nodes (43): dependencies, @angular/cdk@^21.0.0, @angular/common@^21.0.0, @angular/compiler@^21.0.0, @angular/core@^21.0.0, @angular/forms@^21.0.0, @angular/material@^21.0.0, @angular/platform-server@^21.0.0 (+35 more)

### Community 4 - "device-storage.ts"
Cohesion: 0.19
Nodes (14): @capacitor/preferences, AppLogEntry, FILE_PATH_BY_GROUP, FILE_STORAGE, FileStoragePlugin, GROUP_KEYS, GROUPS, KEY_TO_GROUP (+6 more)

### Community 5 - "morris-engine.ts"
Cohesion: 0.06
Nodes (66): createPreviewMorrisState(), BotDefinition, BOTS, personalityMorris(), personalityMove(), win(), SEARCH_BY_BOT, CoachReview (+58 more)

### Community 6 - "Android LAN Framing & Unit Tests"
Cohesion: 0.11
Nodes (4): ExampleInstrumentedTest, LanFrames, ExampleUnitTest, LanFramesTest

### Community 7 - "NPM DevDependencies & Tooling"
Cohesion: 0.08
Nodes (25): devDependencies, @angular/build@^21.0.0, @angular/cli@^21.0.0, @angular/compiler-cli@^21.0.0, cross-env@^10.1.0, jsdom@^27.0.0, postcss@^8.5.3, tailwindcss@^4.1.12 (+17 more)

### Community 10 - "PlayerStats"
Cohesion: 0.11
Nodes (8): COINS_PER_ROUND, count(), emptyRecord(), MatchOutcome, MatchResult, PlayerRecord, restoreRecord(), PlayerStats

### Community 14 - "Android Wi-Fi IP & Subnet Resolver"
Cohesion: 0.15
Nodes (3): LanAddresses, WifiLink, LanAddressesTest

### Community 15 - "Avatar System & Gravatar"
Cohesion: 0.16
Nodes (11): AVATAR_ART_DIR, AVATAR_SVG_DIR, CARTOON_AVATARS, cartoonAvatarUrl(), gravatarUrl(), hashGravatarEmail(), LEGACY_CARTOON_AVATARS, NEW_SVG_AVATARS (+3 more)

### Community 17 - "TwelveBilling"
Cohesion: 0.13
Nodes (7): NATIVE_TWELVE_BILLING, Operation, plugin, native, TwelveBilling, TwelveBillingPlugin, TwelveStoreStatus

### Community 18 - "runtime-config.ts"
Cohesion: 0.11
Nodes (12): @capacitor/core@^8.6.3, @capacitor/filesystem@^8.0.0, @capacitor/share@^8.0.0, @capacitor/core, @capacitor/filesystem, @capacitor/share, TestSocket, challengeCode() (+4 more)

### Community 19 - "Express SSR & WebSocket Server"
Cohesion: 0.16
Nodes (11): rooms, server, settings, origin(), publicRuntimeSettings(), angularApp, app, browserDistFolder (+3 more)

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

### Community 28 - "item-catalog.ts"
Cohesion: 0.09
Nodes (12): CartoonAvatar, AvatarPackCategory, ItemCategory, ItemTier, ItemCatalog, ItemPaletteSpec, PACK_STARTER_AVATARS, PACK_THEME_LABELS (+4 more)

### Community 29 - "Angular SSR Config & Routes"
Cohesion: 0.16
Nodes (11): @angular/platform-browser@^21.0.0, @angular/router@^21.0.0, @angular/ssr@^21.0.0, @angular/platform-browser, @angular/router, @angular/ssr, appConfig, config (+3 more)

### Community 30 - "Project Source ZIP Allowlist Exporter"
Cohesion: 0.27
Nodes (8): ALLOWED_DIRS, ALLOWED_ROOT_FILES, buildZipBuffer(), collectSafeFiles(), crc32(), CRC_TABLE, createProjectZipArchive(), ZipEntry

### Community 31 - "Angular Serve & Proxy Targets"
Cohesion: 0.20
Nodes (10): serve, production, proxyConfig, budgets, buildTarget, outputHashing, builder, configurations (+2 more)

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
Cohesion: 0.31
Nodes (3): CoinService, emptyWallet(), signWalletState()

### Community 40 - "store.service.ts"
Cohesion: 0.16
Nodes (11): ECONOMY_CONFIG, EconomyConfigShape, StarRating, calculateBotWinReward(), calculateLegacyRetroactiveCoins(), calculateTotalPoolByMode(), sum(), getStarRate() (+3 more)

### Community 41 - "server-rivalries.ts"
Cohesion: 0.29
Nodes (4): GuestIdentity, Journal, Meeting, Rivalry

### Community 43 - "Angular Lint & Test Architects"
Cohesion: 0.29
Nodes (7): architect, lint, test, builder, options, lintFilePatterns, builder

### Community 46 - "Angular App Project Metadata"
Cohesion: 0.33
Nodes (6): prefix, projectType, root, schematics, sourceRoot, app

### Community 47 - "lan-session.spec.ts"
Cohesion: 0.16
Nodes (3): Event, LocalTestTransport, pairedSessions()

### Community 48 - "dooz-3d-stage.ts"
Cohesion: 0.13
Nodes (9): MorrisLesson, BoardColorTokens, CameraPreset, STAGE_ENV_CONFIG, StageEnvironmentConfig, MorrisBoard, MorrisAiDecision, MorrisNodeCoord (+1 more)

### Community 51 - "Capacitor CLI Config"
Cohesion: 0.50
Nodes (3): config, @capacitor/cli@^8.0.0, @capacitor/cli

### Community 55 - "@angular/core"
Cohesion: 0.19
Nodes (11): @angular/core, PlayerAvatarComponent, BADGES, AvatarFilter, Language, TITLES, TranslatePipe, AdSlotVariant (+3 more)

### Community 57 - "color-palette.ts"
Cohesion: 0.16
Nodes (13): ColorSwatch, CURATED_COLOR_SWATCHES, getDefaultPieceHex(), hexToRgb(), hexToRgba(), mixHex(), normalizeHex(), ColorPalettePicker (+5 more)

### Community 59 - "app.ts"
Cohesion: 0.15
Nodes (20): @angular/common, PieceShades, DoozPieceSvg, AiStarterMode, BoardTheme, ColorMode, ENVIRONMENT_THEMES, EnvironmentTheme (+12 more)

### Community 60 - "avatar-pack-100.ts"
Cohesion: 0.14
Nodes (19): AVATAR_PACK_100, AvatarPackEntry, CATS, KINDS, PACK_AVATAR_IDS, PACK_MAP, RAW_PACK, renderAccessory() (+11 more)

### Community 66 - "dooz-history-panel.ts"
Cohesion: 0.16
Nodes (9): DoozHistoryPanel, HISTORY_ERAS, HistoryEra, VARIANT_EVOLUTION, VariantEvolution, EnvironmentOption, QuickEmote, AdSlotComponent (+1 more)

### Community 68 - "play-timer.service.ts"
Cohesion: 0.15
Nodes (8): defaultSettings(), emptySessionStats(), PersistedPlayTimer, PlayTimerStatus, SessionSummaryStats, TIMER_CLOCK, TimerClockAdapter, TimerRingPhase

### Community 69 - "online-client.ts"
Cohesion: 0.18
Nodes (13): QuickEmoteId, checkLanStatus(), lanAvailable(), LanNetworkStatus, LanSettingsTarget, LocalEndpoint, LocalInvite, openLanSettings() (+5 more)

### Community 70 - "play-timer.spec.ts"
Cohesion: 0.13
Nodes (4): createClock(), FakeNotifier, MemoryStorage, setup()

### Community 72 - "LanSession"
Cohesion: 0.15
Nodes (5): bytes(), LanPlugin, LanSession, ClientWsMessage, OnlineRoomManager

### Community 74 - "PlayTimerModal"
Cohesion: 0.14
Nodes (7): PLAY_TIMER_CONFIG, PlayTimerConfigShape, PlayTimerPreset, TimerBackgroundBehavior, TimerEndBehavior, PlayTimerModal, PlayTimerSettings

### Community 75 - "play-timer-notifier.ts"
Cohesion: 0.14
Nodes (4): NativePlayTimerNotify, PLAY_TIMER_NOTIFY_PLUGIN, PlayTimerNotifier, PlayTimerNotifyPlugin

### Community 76 - "store.service.ts"
Cohesion: 0.25
Nodes (8): emptyVariantRecords(), fnv1aHex(), hashQaPass(), initialStoreState(), ItemAccessInfo, ItemLockStatus, signStoreState(), StoreProgressState

### Community 77 - "Action"
Cohesion: 0.50
Nodes (4): Action, OFFER, PURCHASE, RESTORE

### Community 80 - "applyMorrisMove"
Cohesion: 0.40
Nodes (7): applyMorrisMove(), applyMorrisPlace(), applyMorrisRemove(), finalizeTurnTransition(), findFormedMillAt(), getRemovableOpponentNodes(), isNodeInMill()

### Community 81 - "BotId"
Cohesion: 0.36
Nodes (4): BotId, getBotById(), Journey, getBotModeMaxCoins()

## Knowledge Gaps
- **3 isolated node(s):** `OFFER`, `PURCHASE`, `RESTORE`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 424 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **39 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `@angular/core` connect `@angular/core` to `room-coordinator.ts`, `coin.service.ts`, `NPM Runtime Dependencies`, `device-storage.ts`, `morris-engine.ts`, `Avatar System & Gravatar`, `TwelveBilling`, `runtime-config.ts`, `item-catalog.ts`, `Angular SSR Config & Routes`, `store.service.ts`, `dooz-3d-stage.ts`, `color-palette.ts`, `app.ts`, `dooz-history-panel.ts`, `play-timer.service.ts`, `online-client.ts`, `play-timer.spec.ts`, `PlayTimerModal`, `play-timer-notifier.ts`, `store.service.ts`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **What connects `OFFER`, `PURCHASE`, `RESTORE` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `coin.service.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `App` connect `App` to `room-coordinator.ts`, `.onWindowKeyDown`, `online-client.ts`, `morris-engine.ts`, `applyMorrisMove`, `BotId`, `dooz-3d-stage.ts`, `.onNativeBack`, `.startGame`, `.resetRoundState`, `parseLanInvite`, `@angular/core`, `app.ts`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Should `NPM Runtime Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06448202959830866 - nodes in this community are weakly interconnected._
- **Why does `PlayTimerService` connect `PlayTimerService` to `play-timer.service.ts`, `play-timer.spec.ts`, `PlayTimerModal`, `.setParentPin`, `@angular/core`, `app.ts`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `morris-engine.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.061542390194075584 - nodes in this community are weakly interconnected._