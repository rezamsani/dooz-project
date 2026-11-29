# Graph Report - dooz-project  (2026-11-29)

## Corpus Check
- 106 files · ~85,701 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 22 file(s) not represented in the graph (top: .xml 12, (none) 4, .properties 2)

## Summary
- 1166 nodes · 2892 edges · 74 communities (46 shown, 28 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 35 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2e7b7dfd`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Morris Engine, Bots & Coach Review
- RoomCoordinator
- room-coordinator.ts
- NPM Runtime Dependencies
- i18n.ts
- Color Palettes & Morris Board UI
- Android LAN Framing & Unit Tests
- NPM DevDependencies & Tooling
- App Root Orchestrator (app.ts)
- Android Store Billing Actions
- PlayerStats Service
- OnlineClient (WS & LAN State)
- @angular/core
- Android TCP LAN Transport Plugin
- Android Wi-Fi IP & Subnet Resolver
- Avatar System & Gravatar
- LanSession
- TwelveBilling Store Gating
- Express SSR & WebSocket Server
- SoundFx WebAudio Synthesizer
- GameVariant
- Myket & Bazaar RSA Billing Plugin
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
- coin.service.ts
- store.service.ts
- Morris 2D Board Component
- ChoiceSheet Bottom-Sheet UI
- Angular Lint & Test Architects
- Three.js 3D Stage Component
- Android MainActivity Plugin Registry
- Angular App Project Metadata
- lan-session.spec.ts
- RivalryStore Atomic Persistence
- Capacitor CLI Config
- online-client.ts
- StoreService
- Player Profile Panel UI
- Round History & Score Records
- Player
- app.ts
- ColorPalettePicker
- RuntimeConfig
- online-server.test.mjs
- store.service.ts
- @angular/router
- @fontsource-variable/vazirmatn@^5.2.0
- @angular/platform-server@^21.0.0
- @capacitor/filesystem
- three@^0.187.0

## God Nodes (most connected - your core abstractions)
1. `App` - 96 edges
2. `@angular/core` - 45 edges
3. `StoreService` - 36 edges
4. `Player` - 36 edges
5. `PlayerStats` - 34 edges
6. `OnlineClient` - 34 edges
7. `GameVariant` - 31 edges
8. `getOpponent()` - 30 edges
9. `RoomCoordinator` - 29 edges
10. `LanTransportPlugin` - 25 edges

## Surprising Connections (you probably didn't know these)
- `StoreProgressState` --references--> `GameVariant`  [EXTRACTED]
  src/app/game/store.service.ts → src/app/game/dooz.types.ts
- `MorrisSearchPosition` --references--> `MorrisState`  [EXTRACTED]
  src/app/game/morris-engine.ts → src/app/game/morris.types.ts
- `SocketMeta` --references--> `Player`  [EXTRACTED]
  src/app/game/room-coordinator.ts → src/app/game/dooz.types.ts
- `AppliedMove` --references--> `CellValue`  [EXTRACTED]
  src/app/game/dooz-engine.ts → src/app/game/dooz.types.ts
- `EconomyConfigShape` --references--> `GameVariant`  [EXTRACTED]
  src/app/game/economy.config.ts → src/app/game/dooz.types.ts

## Import Cycles
- None detected.

## Communities (74 total, 28 thin omitted)

### Community 0 - "Morris Engine, Bots & Coach Review"
Cohesion: 0.06
Nodes (64): createPreviewMorrisState(), BotDefinition, personalityMorris(), personalityMove(), win(), SEARCH_BY_BOT, CoachReview, reviewMorris() (+56 more)

### Community 1 - "RoomCoordinator"
Cohesion: 0.21
Nodes (5): createEmptyBoard(), RoomCoordinator, RoomIdentityStore, sanitizePlayerName(), sendJson()

### Community 2 - "room-coordinator.ts"
Cohesion: 0.17
Nodes (11): PlayerAvatar, OnlinePlayerInfo, ALLOWED_EMOTE_IDS, generateRoomCode(), GuestIdentity, PlayerSlot, RandomBytes, randomHex() (+3 more)

### Community 3 - "NPM Runtime Dependencies"
Cohesion: 0.06
Nodes (34): dependencies, @angular/cdk@^21.0.0, @angular/common@^21.0.0, @angular/compiler@^21.0.0, @angular/core@^21.0.0, @angular/forms@^21.0.0, @angular/material@^21.0.0, @capacitor/android@^8.6.3 (+26 more)

### Community 4 - "i18n.ts"
Cohesion: 0.20
Nodes (7): DoozHistoryPanel, HISTORY_ERAS, HistoryEra, VARIANT_EVOLUTION, QuickEmote, TranslatePipe, DoozIconName

### Community 5 - "Color Palettes & Morris Board UI"
Cohesion: 0.15
Nodes (27): BoardColorTokens, ColorSwatch, CURATED_COLOR_SWATCHES, getDefaultPieceHex(), hexToRgb(), hexToRgba(), mixHex(), normalizeHex() (+19 more)

### Community 6 - "Android LAN Framing & Unit Tests"
Cohesion: 0.11
Nodes (4): ExampleInstrumentedTest, LanFrames, ExampleUnitTest, LanFramesTest

### Community 7 - "NPM DevDependencies & Tooling"
Cohesion: 0.10
Nodes (28): devDependencies, @angular/build@^21.0.0, @angular/cli@^21.0.0, @angular/compiler-cli@^21.0.0, cross-env@^10.1.0, jsdom@^27.0.0, postcss@^8.5.3, tailwindcss@^4.1.12 (+20 more)

### Community 9 - "Android Store Billing Actions"
Cohesion: 0.21
Nodes (5): DoozBillingPlugin, Action, OFFER, PURCHASE, RESTORE

### Community 10 - "PlayerStats Service"
Cohesion: 0.11
Nodes (7): COINS_PER_ROUND, count(), emptyRecord(), MatchResult, PlayerRecord, restoreRecord(), PlayerStats

### Community 12 - "@angular/core"
Cohesion: 0.11
Nodes (14): @angular/common, @angular/core, appConfig, KEYS, NATIVE_PREFERENCES, NATIVE_STORAGE, NativePreferences, Preferences (+6 more)

### Community 14 - "Android Wi-Fi IP & Subnet Resolver"
Cohesion: 0.15
Nodes (3): LanAddresses, WifiLink, LanAddressesTest

### Community 15 - "Avatar System & Gravatar"
Cohesion: 0.13
Nodes (14): AVATAR_ART_DIR, AVATAR_SVG_DIR, CARTOON_AVATARS, cartoonAvatarUrl(), gravatarUrl(), hashGravatarEmail(), isSvgAvatar(), LEGACY_CARTOON_AVATARS (+6 more)

### Community 17 - "LanSession"
Cohesion: 0.17
Nodes (4): LanPlugin, LanSession, ClientWsMessage, OnlineRoomManager

### Community 18 - "TwelveBilling Store Gating"
Cohesion: 0.13
Nodes (7): NATIVE_TWELVE_BILLING, Operation, plugin, native, TwelveBilling, TwelveBillingPlugin, TwelveStoreStatus

### Community 19 - "Express SSR & WebSocket Server"
Cohesion: 0.14
Nodes (10): angularApp, app, browserDistFolder, reqHandler, GuestIdentity, Journal, Meeting, Rivalry (+2 more)

### Community 21 - "GameVariant"
Cohesion: 0.26
Nodes (7): BotId, VariantEvolution, GameVariant, DailyResult, Journey, BotWinRewardResult, getBotModeMaxCoins()

### Community 23 - "NPM Scripts & Workflows"
Cohesion: 0.13
Nodes (15): scripts, android:init, android:open, android:sync, build, build:mobile, dev, lint (+7 more)

### Community 24 - "build-mobile.mjs"
Cohesion: 0.14
Nodes (8): build, envFile, root, settings, compile, online, root, { webPort }

### Community 25 - "PlayerJourney"
Cohesion: 0.23
Nodes (3): initial(), PlayerJourney, MatchOutcome

### Community 26 - "TypeScript Compiler Config"
Cohesion: 0.14
Nodes (13): compilerOptions, allowJs, esModuleInterop, module, moduleResolution, noEmitOnError, outDir, rootDir (+5 more)

### Community 27 - "ESLint Configuration"
Cohesion: 0.17
Nodes (10): angular, {defineConfig}, eslint, tseslint, angular-eslint@21.1.0, eslint@^9.39.1, typescript-eslint@8.47.0, angular-eslint (+2 more)

### Community 28 - "item-catalog.ts"
Cohesion: 0.09
Nodes (9): CartoonAvatar, ItemCategory, ItemTier, ItemCatalog, ItemPaletteSpec, STORE_ITEMS, StoreItem, UnlockCondition (+1 more)

### Community 29 - "Angular SSR Config & Routes"
Cohesion: 0.24
Nodes (7): @angular/platform-browser@^21.0.0, @angular/ssr@^21.0.0, @angular/platform-browser, @angular/ssr, config, serverConfig, serverRoutes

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
Cohesion: 0.23
Nodes (12): { onlinePort }, rooms, server, settings, developmentSettings(), origin(), port(), publicRuntimeSettings() (+4 more)

### Community 39 - "coin.service.ts"
Cohesion: 0.08
Nodes (12): CloudSyncAdapter, CoinPackBillingAdapter, CoinService, CoinTransaction, CoinWalletState, daysBetweenIso(), emptyWallet(), fnv1aHex() (+4 more)

### Community 40 - "store.service.ts"
Cohesion: 0.20
Nodes (12): BOTS, getBotById(), ECONOMY_CONFIG, EconomyConfigShape, StarRating, calculateBotWinReward(), calculateTotalPoolByMode(), sum() (+4 more)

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

### Community 52 - "online-client.ts"
Cohesion: 0.13
Nodes (16): QuickEmoteId, bytes(), checkLanStatus(), lanAvailable(), LanNetworkStatus, LanSettingsTarget, LocalEndpoint, LocalInvite (+8 more)

### Community 54 - "StoreService"
Cohesion: 0.17
Nodes (3): fnv1aHex(), signStoreState(), StoreService

### Community 58 - "Player"
Cohesion: 0.21
Nodes (18): MorrisLesson, BoardRule, CellValue, Player, ScoreBoard, TurnTimeLimit, WinResult, ReviewPosition (+10 more)

### Community 59 - "app.ts"
Cohesion: 0.09
Nodes (16): @angular/forms, CameraPreset, GameMode, GameState, MoveSnapshot, PIECE_STYLES, QUICK_EMOTES, BotRoster (+8 more)

### Community 66 - "RuntimeConfig"
Cohesion: 0.16
Nodes (4): TestSocket, onlineSocketUrl(), RuntimeConfig, serverOrigin()

### Community 67 - "online-server.test.mjs"
Cohesion: 0.20
Nodes (3): ws@^8.23.0, ws, nextMessage()

### Community 68 - "store.service.ts"
Cohesion: 0.29
Nodes (6): emptyVariantRecords(), hashQaPass(), initialStoreState(), ItemAccessInfo, ItemLockStatus, StoreProgressState

### Community 69 - "@angular/router"
Cohesion: 0.50
Nodes (3): @angular/router@^21.0.0, @angular/router, routes

### Community 70 - "@fontsource-variable/vazirmatn@^5.2.0"
Cohesion: 0.33
Nodes (4): @fontsource-variable/vazirmatn@^5.2.0, @types/ws@^8.18.2, @fontsource-variable/vazirmatn, @types/ws

## Knowledge Gaps
- **3 isolated node(s):** `OFFER`, `PURCHASE`, `RESTORE`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 343 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `@angular/core` connect `@angular/core` to `RuntimeConfig`, `NPM Runtime Dependencies`, `i18n.ts`, `Color Palettes & Morris Board UI`, `store.service.ts`, `NPM DevDependencies & Tooling`, `coin.service.ts`, `store.service.ts`, `PlayerStats Service`, `Avatar System & Gravatar`, `TwelveBilling Store Gating`, `online-client.ts`, `GameVariant`, `Player`, `app.ts`, `item-catalog.ts`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **What connects `OFFER`, `PURCHASE`, `RESTORE` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Morris Engine, Bots & Coach Review` be split into smaller, more focused modules?**
  _Cohesion score 0.0584385226741468 - nodes in this community are weakly interconnected._
- **Why does `App` connect `App Root Orchestrator (app.ts)` to `Morris Engine, Bots & Coach Review`, `Keyboard Shortcuts Handler`, `room-coordinator.ts`, `@angular/core`, `Match Lifecycle Control`, `TwelveBilling Store Gating`, `online-client.ts`, `.syncFromOnlineRoom`, `.resetRoundState`, `Round History & Score Records`, `Player`, `app.ts`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `NPM Runtime Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.058823529411764705 - nodes in this community are weakly interconnected._
- **Why does `StoreService` connect `StoreService` to `store.service.ts`, `Color Palettes & Morris Board UI`, `store.service.ts`, `Avatar System & Gravatar`, `GameVariant`, `app.ts`, `item-catalog.ts`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `Color Palettes & Morris Board UI` be split into smaller, more focused modules?**
  _Cohesion score 0.14615384615384616 - nodes in this community are weakly interconnected._