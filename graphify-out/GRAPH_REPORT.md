# Graph Report - dooz-project  (2026-12-02)

## Corpus Check
- 119 files · ~112,503 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 22 file(s) not represented in the graph (top: .xml 12, (none) 4, .properties 2)

## Summary
- 1410 nodes · 3492 edges · 84 communities (51 shown, 33 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 36 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b1efd3c6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Player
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
- item-catalog.ts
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
- avatar.ts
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
- room-coordinator.ts
- ChoiceSheet Bottom-Sheet UI
- Angular Lint & Test Architects
- Three.js 3D Stage Component
- Android MainActivity Plugin Registry
- Angular App Project Metadata
- lan-session.spec.ts
- DeviceStorage
- RivalryStore Atomic Persistence
- Capacitor CLI Config
- .onNativeBack
- StoreService
- @angular/core
- ProfilePanel
- dooz-3d-stage.ts
- PlayTimerService
- PlayerProfile
- dooz.types.ts
- BotId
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
- store.service.ts
- build-mobile.mjs
- createSharedMemFs
- RewardedAdAdapter

## God Nodes (most connected - your core abstractions)
1. `App` - 121 edges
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
- `QuickEmote` --references--> `DoozIconName`  [EXTRACTED]
  src/app/game/dooz.types.ts → src/app/ui/dooz-icon.ts
- `SocketMeta` --references--> `Player`  [EXTRACTED]
  src/app/game/room-coordinator.ts → src/app/game/dooz.types.ts
- `Journey` --references--> `BotId`  [EXTRACTED]
  src/app/game/player-journey.ts → src/app/game/bot-personalities.ts
- `AppliedMove` --references--> `CellValue`  [EXTRACTED]
  src/app/game/dooz-engine.ts → src/app/game/dooz.types.ts

## Import Cycles
- None detected.

## Communities (84 total, 33 thin omitted)

### Community 0 - "Player"
Cohesion: 0.37
Nodes (12): BoardRule, CellValue, Player, ScoreBoard, TurnTimeLimit, WinResult, ReviewPosition, ThreeLesson (+4 more)

### Community 3 - "NPM Runtime Dependencies"
Cohesion: 0.06
Nodes (45): dependencies, @angular/cdk@^21.0.0, @angular/common@^21.0.0, @angular/compiler@^21.0.0, @angular/core@^21.0.0, @angular/forms@^21.0.0, @angular/material@^21.0.0, @angular/platform-server@^21.0.0 (+37 more)

### Community 4 - "device-storage.ts"
Cohesion: 0.15
Nodes (16): @capacitor/preferences@^8.0.0, @capacitor/preferences, AppLogEntry, FILE_PATH_BY_GROUP, FILE_STORAGE, FileStoragePlugin, GROUP_KEYS, GROUPS (+8 more)

### Community 5 - "dooz-engine.ts"
Cohesion: 0.11
Nodes (30): BotDefinition, personalityMorris(), personalityMove(), win(), SEARCH_BY_BOT, CoachReview, DailyChallenge, AppliedMove (+22 more)

### Community 6 - "Android LAN Framing & Unit Tests"
Cohesion: 0.11
Nodes (4): ExampleInstrumentedTest, LanFrames, ExampleUnitTest, LanFramesTest

### Community 7 - "NPM DevDependencies & Tooling"
Cohesion: 0.08
Nodes (25): devDependencies, @angular/build@^21.0.0, @angular/cli@^21.0.0, @angular/compiler-cli@^21.0.0, cross-env@^10.1.0, jsdom@^27.0.0, postcss@^8.5.3, tailwindcss@^4.1.12 (+17 more)

### Community 11 - "RoomCoordinator"
Cohesion: 0.22
Nodes (4): RoomCoordinator, RoomIdentityStore, sanitizeRoomCode(), sendJson()

### Community 12 - "LanSession"
Cohesion: 0.22
Nodes (3): LanPlugin, LanSession, ClientWsMessage

### Community 14 - "Android Wi-Fi IP & Subnet Resolver"
Cohesion: 0.15
Nodes (3): LanAddresses, WifiLink, LanAddressesTest

### Community 15 - "item-catalog.ts"
Cohesion: 0.05
Nodes (31): CartoonAvatar, AVATAR_PACK_100, AvatarPackCategory, AvatarPackEntry, CATS, KINDS, PACK_AVATAR_IDS, PACK_MAP (+23 more)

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
Cohesion: 0.13
Nodes (8): VariantEvolution, GameVariant, EconomyConfigShape, tehranDay(), DailyResult, initial(), Journey, PlayerJourney

### Community 26 - "TypeScript Compiler Config"
Cohesion: 0.14
Nodes (13): compilerOptions, allowJs, esModuleInterop, module, moduleResolution, noEmitOnError, outDir, rootDir (+5 more)

### Community 27 - "ESLint Configuration"
Cohesion: 0.17
Nodes (10): angular, {defineConfig}, eslint, tseslint, angular-eslint@21.1.0, eslint@^9.39.1, typescript-eslint@8.47.0, angular-eslint (+2 more)

### Community 28 - "avatar.ts"
Cohesion: 0.13
Nodes (16): @angular/common, AVATAR_ART_DIR, AVATAR_SVG_DIR, CARTOON_AVATARS, cartoonAvatarUrl(), gravatarUrl(), hashGravatarEmail(), LEGACY_CARTOON_AVATARS (+8 more)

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
Nodes (32): reviewMorris(), ADJACENCY_NINE, ADJACENCY_TWELVE, applyDecision(), applyMorrisMove(), applyMorrisPlace(), applyMorrisRemove(), canPlayerFly() (+24 more)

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
Cohesion: 0.19
Nodes (5): CoinService, daysBetweenIso(), emptyWallet(), fnv1aHex(), signWalletState()

### Community 40 - "store.service.ts"
Cohesion: 0.14
Nodes (14): BOTS, CloudSyncAdapter, CoinPackBillingAdapter, CoinTransaction, CoinWalletState, ECONOMY_CONFIG, StarRating, calculateBotWinReward() (+6 more)

### Community 41 - "room-coordinator.ts"
Cohesion: 0.15
Nodes (14): createPreviewMorrisState(), normalizeAvatar(), createEmptyBoard(), createInitialMorrisState(), getInitialPieceCount(), ServerWsMessage, ALLOWED_EMOTE_IDS, generateRoomCode() (+6 more)

### Community 43 - "Angular Lint & Test Architects"
Cohesion: 0.29
Nodes (7): architect, lint, test, builder, options, lintFilePatterns, builder

### Community 46 - "Angular App Project Metadata"
Cohesion: 0.33
Nodes (6): prefix, projectType, root, schematics, sourceRoot, app

### Community 47 - "lan-session.spec.ts"
Cohesion: 0.16
Nodes (3): Event, LocalTestTransport, pairedSessions()

### Community 51 - "Capacitor CLI Config"
Cohesion: 0.50
Nodes (3): config, @capacitor/cli@^8.0.0, @capacitor/cli

### Community 54 - "StoreService"
Cohesion: 0.14
Nodes (4): deriveNineLevelFromRecords(), initialStoreState(), signStoreState(), StoreService

### Community 55 - "@angular/core"
Cohesion: 0.14
Nodes (16): @angular/core, @angular/forms, QaActionId, HISTORY_ERAS, HistoryEra, VARIANT_EVOLUTION, challengeCode(), ShareCard (+8 more)

### Community 57 - "dooz-3d-stage.ts"
Cohesion: 0.15
Nodes (14): ColorSwatch, CURATED_COLOR_SWATCHES, getDefaultPieceHex(), hexToRgb(), hexToRgba(), mixHex(), normalizeHex(), ColorPalettePicker (+6 more)

### Community 60 - "dooz.types.ts"
Cohesion: 0.13
Nodes (21): BoardColorTokens, CameraPreset, STAGE_ENV_CONFIG, StageEnvironmentConfig, DoozPieceSvg, AiStarterMode, BoardTheme, ColorMode (+13 more)

### Community 66 - "BotId"
Cohesion: 0.22
Nodes (6): BotId, getBotById(), BotRoster, BotWinRewardResult, sum(), getBotModeMaxCoins()

### Community 67 - "server-rivalries.ts"
Cohesion: 0.29
Nodes (4): GuestIdentity, Journal, Meeting, Rivalry

### Community 68 - "play-timer.service.ts"
Cohesion: 0.16
Nodes (13): PLAY_TIMER_CONFIG, PlayTimerConfigShape, PlayTimerPreset, TimerBackgroundBehavior, TimerEndBehavior, clampMinutes(), defaultSettings(), emptySessionStats() (+5 more)

### Community 69 - "online-client.ts"
Cohesion: 0.11
Nodes (15): QuickEmoteId, bytes(), checkLanStatus(), lanAvailable(), LanNetworkStatus, LanSettingsTarget, LocalEndpoint, LocalInvite (+7 more)

### Community 70 - "play-timer.spec.ts"
Cohesion: 0.10
Nodes (6): TIMER_CLOCK, TimerClockAdapter, createClock(), FakeNotifier, MemoryStorage, setup()

### Community 72 - "play-timer-notifier.ts"
Cohesion: 0.14
Nodes (4): NativePlayTimerNotify, PLAY_TIMER_NOTIFY_PLUGIN, PlayTimerNotifier, PlayTimerNotifyPlugin

### Community 75 - "player-score.ts"
Cohesion: 0.25
Nodes (6): COINS_PER_ROUND, count(), emptyRecord(), MatchResult, PlayerRecord, restoreRecord()

### Community 76 - "app.ts"
Cohesion: 0.09
Nodes (12): HomeTab, AppModals, DoozHistoryPanel, RoundRecord, JourneyPanel, MatchExtrasSheet, PlaySessionSummary, PlayTimerRing (+4 more)

### Community 77 - "Action"
Cohesion: 0.50
Nodes (4): Action, OFFER, PURCHASE, RESTORE

### Community 78 - "dooz-3d-stage.ts"
Cohesion: 0.18
Nodes (9): MorrisLesson, MorrisBoard, MorrisAiDecision, MorrisEdge, MorrisMill, MorrisNodeCoord, MorrisSnapshot, MorrisTurnAction (+1 more)

### Community 79 - "store.service.ts"
Cohesion: 0.25
Nodes (7): emptyVariantRecords(), fnv1aHex(), hashQaPass(), ItemAccessInfo, ItemLockStatus, signLegacyStoreState(), StoreProgressState

### Community 80 - "build-mobile.mjs"
Cohesion: 0.29
Nodes (4): build, envFile, root, settings

## Knowledge Gaps
- **3 isolated node(s):** `OFFER`, `PURCHASE`, `RESTORE`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 430 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **33 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `App` connect `App` to `morris-engine.ts`, `Player`, `.onWindowKeyDown`, `BotId`, `online-client.ts`, `dooz-engine.ts`, `app.ts`, `item-catalog.ts`, `TwelveBilling`, `.onNativeBack`, `.resetRoundState`, `.startGame`, `PlayerJourney`, `avatar.ts`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **What connects `OFFER`, `PURCHASE`, `RESTORE` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `NPM Runtime Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06183574879227053 - nodes in this community are weakly interconnected._
- **Why does `@angular/core` connect `@angular/core` to `Player`, `NPM Runtime Dependencies`, `device-storage.ts`, `item-catalog.ts`, `TwelveBilling`, `runtime-config.ts`, `PlayerJourney`, `avatar.ts`, `Angular SSR Config & Routes`, `store.service.ts`, `dooz-3d-stage.ts`, `dooz.types.ts`, `play-timer.service.ts`, `online-client.ts`, `play-timer.spec.ts`, `play-timer-notifier.ts`, `app.ts`, `dooz-3d-stage.ts`, `store.service.ts`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `dooz-engine.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1099290780141844 - nodes in this community are weakly interconnected._
- **Why does `PlayTimerService` connect `PlayTimerService` to `play-timer.service.ts`, `play-timer.spec.ts`, `app.ts`, `.tick`, `@angular/core`, `PlayerJourney`, `dooz.types.ts`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Should `Android LAN Framing & Unit Tests` be split into smaller, more focused modules?**
  _Cohesion score 0.10574712643678161 - nodes in this community are weakly interconnected._