# Graph Report - dooz-project  (2026-11-29)

## Corpus Check
- 106 files · ~83,847 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 24 file(s) not represented in the graph (top: .xml 14, (none) 4, .properties 2)

## Summary
- 1144 nodes · 2828 edges · 67 communities (38 shown, 29 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 35 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b11179c3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Morris Engine, Bots & Coach Review
- RoomCoordinator, LAN & 3x3 Engine
- dooz.types.ts
- NPM Runtime Dependencies
- i18n.ts
- Color Palettes & Morris Board UI
- Android LAN Framing & Unit Tests
- NPM DevDependencies & Tooling
- App Root Orchestrator (app.ts)
- Android Store Billing Actions
- PlayerStats Service
- OnlineClient (WS & LAN State)
- online-client.ts
- Android TCP LAN Transport Plugin
- Android Wi-Fi IP & Subnet Resolver
- Avatar System & Gravatar
- I18n
- TwelveBilling Store Gating
- Express SSR & WebSocket Server
- SoundFx WebAudio Synthesizer
- PlayerDashboard
- Myket & Bazaar RSA Billing Plugin
- NPM Scripts & Workflows
- online-server.test.mjs
- GameVariant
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
- Rivalry & Identity Data Models
- Match Lifecycle Control
- RivalryStore Atomic Persistence
- Capacitor CLI Config
- LAN Invite Parser (IP:PORT/CODE)
- StoreService
- Player Profile Panel UI
- Round History & Score Records
- Player
- app.ts
- ColorPalettePicker
- build-mobile.mjs

## God Nodes (most connected - your core abstractions)
1. `App` - 94 edges
2. `@angular/core` - 45 edges
3. `Player` - 36 edges
4. `OnlineClient` - 34 edges
5. `PlayerStats` - 33 edges
6. `GameVariant` - 30 edges
7. `getOpponent()` - 30 edges
8. `RoomCoordinator` - 29 edges
9. `LanTransportPlugin` - 25 edges
10. `SoundFx` - 24 edges

## Surprising Connections (you probably didn't know these)
- `SocketMeta` --references--> `Player`  [EXTRACTED]
  src/app/game/room-coordinator.ts → src/app/game/dooz.types.ts
- `AppliedMove` --references--> `CellValue`  [EXTRACTED]
  src/app/game/dooz-engine.ts → src/app/game/dooz.types.ts
- `VariantEvolution` --references--> `GameVariant`  [EXTRACTED]
  src/app/game/dooz-history-panel.ts → src/app/game/dooz.types.ts
- `StoreProgressState` --references--> `GameVariant`  [EXTRACTED]
  src/app/game/store.service.ts → src/app/game/dooz.types.ts
- `MorrisSearchPosition` --references--> `MorrisState`  [EXTRACTED]
  src/app/game/morris-engine.ts → src/app/game/morris.types.ts

## Import Cycles
- None detected.

## Communities (67 total, 29 thin omitted)

### Community 0 - "Morris Engine, Bots & Coach Review"
Cohesion: 0.06
Nodes (64): createPreviewMorrisState(), BotDefinition, personalityMorris(), personalityMove(), win(), SEARCH_BY_BOT, CoachReview, reviewMorris() (+56 more)

### Community 1 - "RoomCoordinator, LAN & 3x3 Engine"
Cohesion: 0.05
Nodes (26): createEmptyBoard(), bytes(), checkLanStatus(), lanAvailable(), LanNetworkStatus, LanPlugin, LanSession, LanSettingsTarget (+18 more)

### Community 2 - "dooz.types.ts"
Cohesion: 0.19
Nodes (19): PlayerAvatar, BoardRule, CellValue, PieceStyleOption, QUICK_EMOTES, QuickEmoteId, ScoreBoard, TurnTimeLimit (+11 more)

### Community 3 - "NPM Runtime Dependencies"
Cohesion: 0.06
Nodes (51): dependencies, @angular/cdk@^21.0.0, @angular/common@^21.0.0, @angular/compiler@^21.0.0, @angular/core@^21.0.0, @angular/forms@^21.0.0, @angular/material@^21.0.0, @angular/platform-server@^21.0.0 (+43 more)

### Community 4 - "i18n.ts"
Cohesion: 0.13
Nodes (12): DoozHistoryPanel, HISTORY_ERAS, HistoryEra, VARIANT_EVOLUTION, VariantEvolution, EnvironmentOption, QuickEmote, Language (+4 more)

### Community 5 - "Color Palettes & Morris Board UI"
Cohesion: 0.19
Nodes (18): BoardColorTokens, ColorSwatch, CURATED_COLOR_SWATCHES, getDefaultPieceHex(), hexToRgb(), hexToRgba(), mixHex(), normalizeHex() (+10 more)

### Community 6 - "Android LAN Framing & Unit Tests"
Cohesion: 0.11
Nodes (4): ExampleInstrumentedTest, LanFrames, ExampleUnitTest, LanFramesTest

### Community 7 - "NPM DevDependencies & Tooling"
Cohesion: 0.08
Nodes (25): devDependencies, @angular/build@^21.0.0, @angular/cli@^21.0.0, @angular/compiler-cli@^21.0.0, cross-env@^10.1.0, jsdom@^27.0.0, postcss@^8.5.3, tailwindcss@^4.1.12 (+17 more)

### Community 9 - "Android Store Billing Actions"
Cohesion: 0.21
Nodes (5): DoozBillingPlugin, Action, OFFER, PURCHASE, RESTORE

### Community 10 - "PlayerStats Service"
Cohesion: 0.08
Nodes (14): AiStarterMode, ViewMode, BADGES, DailyResult, initial(), COINS_PER_ROUND, count(), emptyRecord() (+6 more)

### Community 12 - "online-client.ts"
Cohesion: 0.07
Nodes (18): @angular/common, @capacitor/core, appConfig, routes, DeviceStorage, KEYS, NATIVE_PREFERENCES, NATIVE_STORAGE (+10 more)

### Community 14 - "Android Wi-Fi IP & Subnet Resolver"
Cohesion: 0.15
Nodes (3): LanAddresses, WifiLink, LanAddressesTest

### Community 15 - "Avatar System & Gravatar"
Cohesion: 0.15
Nodes (15): @angular/core, AVATAR_ART_DIR, AVATAR_SVG_DIR, CARTOON_AVATARS, cartoonAvatarUrl(), gravatarUrl(), hashGravatarEmail(), isSvgAvatar() (+7 more)

### Community 18 - "TwelveBilling Store Gating"
Cohesion: 0.14
Nodes (7): NATIVE_TWELVE_BILLING, Operation, plugin, native, TwelveBilling, TwelveBillingPlugin, TwelveStoreStatus

### Community 19 - "Express SSR & WebSocket Server"
Cohesion: 0.15
Nodes (12): rooms, server, settings, origin(), publicRuntimeSettings(), angularApp, app, browserDistFolder (+4 more)

### Community 23 - "NPM Scripts & Workflows"
Cohesion: 0.13
Nodes (15): scripts, android:init, android:open, android:sync, build, build:mobile, dev, lint (+7 more)

### Community 24 - "online-server.test.mjs"
Cohesion: 0.13
Nodes (5): nextMessage(), compile, online, root, { webPort }

### Community 25 - "GameVariant"
Cohesion: 0.13
Nodes (8): BotId, GameVariant, EconomyConfigShape, BotRoster, JourneyPanel, Journey, PlayerJourney, getBotModeMaxCoins()

### Community 26 - "TypeScript Compiler Config"
Cohesion: 0.14
Nodes (13): compilerOptions, allowJs, esModuleInterop, module, moduleResolution, noEmitOnError, outDir, rootDir (+5 more)

### Community 27 - "ESLint Configuration"
Cohesion: 0.17
Nodes (10): angular, {defineConfig}, eslint, tseslint, angular-eslint@21.1.0, eslint@^9.39.1, typescript-eslint@8.47.0, angular-eslint (+2 more)

### Community 28 - "item-catalog.ts"
Cohesion: 0.11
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
Cohesion: 0.33
Nodes (7): { onlinePort }, developmentSettings(), port(), { readFileSync }, readProjectSettings(), { resolve }, serverSettings()

### Community 39 - "coin.service.ts"
Cohesion: 0.12
Nodes (11): CloudSyncAdapter, CoinPackBillingAdapter, CoinService, CoinTransaction, CoinWalletState, daysBetweenIso(), emptyWallet(), fnv1aHex() (+3 more)

### Community 40 - "store.service.ts"
Cohesion: 0.16
Nodes (18): BOTS, getBotById(), ECONOMY_CONFIG, StarRating, BotWinRewardResult, calculateBotWinReward(), calculateTotalPoolByMode(), sum() (+10 more)

### Community 43 - "Angular Lint & Test Architects"
Cohesion: 0.29
Nodes (7): architect, lint, test, builder, options, lintFilePatterns, builder

### Community 46 - "Angular App Project Metadata"
Cohesion: 0.33
Nodes (6): prefix, projectType, root, schematics, sourceRoot, app

### Community 47 - "Rivalry & Identity Data Models"
Cohesion: 0.29
Nodes (4): GuestIdentity, Journal, Meeting, Rivalry

### Community 51 - "Capacitor CLI Config"
Cohesion: 0.50
Nodes (3): config, @capacitor/cli@^8.0.0, @capacitor/cli

### Community 58 - "Player"
Cohesion: 0.27
Nodes (10): MorrisLesson, Player, ReviewPosition, ThreeLesson, MorrisAiDecision, MorrisEdge, MorrisMill, MorrisSnapshot (+2 more)

### Community 59 - "app.ts"
Cohesion: 0.15
Nodes (12): CameraPreset, STAGE_ENV_CONFIG, StageEnvironmentConfig, ENVIRONMENT_THEMES, EnvironmentTheme, GameState, MoveSnapshot, PIECE_STYLES (+4 more)

### Community 66 - "build-mobile.mjs"
Cohesion: 0.29
Nodes (4): build, envFile, root, settings

## Knowledge Gaps
- **3 isolated node(s):** `OFFER`, `PURCHASE`, `RESTORE`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 330 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `App` connect `App Root Orchestrator (app.ts)` to `Morris Engine, Bots & Coach Review`, `Keyboard Shortcuts Handler`, `dooz.types.ts`, `RoomCoordinator, LAN & 3x3 Engine`, `i18n.ts`, `PlayerStats Service`, `online-client.ts`, `Match Lifecycle Control`, `TwelveBilling Store Gating`, `LAN Invite Parser (IP:PORT/CODE)`, `Replay & Timer Controls`, `.resetRoundState`, `Round History & Score Records`, `Player`, `app.ts`, `Angular SSR Config & Routes`, `GameVariant`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **What connects `OFFER`, `PURCHASE`, `RESTORE` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Morris Engine, Bots & Coach Review` be split into smaller, more focused modules?**
  _Cohesion score 0.059841047218326324 - nodes in this community are weakly interconnected._
- **Why does `@angular/core` connect `Avatar System & Gravatar` to `Morris Engine, Bots & Coach Review`, `dooz.types.ts`, `NPM Runtime Dependencies`, `i18n.ts`, `Color Palettes & Morris Board UI`, `coin.service.ts`, `store.service.ts`, `PlayerStats Service`, `online-client.ts`, `TwelveBilling Store Gating`, `GameVariant`, `Player`, `app.ts`, `item-catalog.ts`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Should `RoomCoordinator, LAN & 3x3 Engine` be split into smaller, more focused modules?**
  _Cohesion score 0.05393000573723465 - nodes in this community are weakly interconnected._
- **Why does `SoundFx` connect `SoundFx WebAudio Synthesizer` to `Morris Engine, Bots & Coach Review`, `Color Palettes & Morris Board UI`, `online-client.ts`, `Avatar System & Gravatar`, `app.ts`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `NPM Runtime Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05505279034690799 - nodes in this community are weakly interconnected._