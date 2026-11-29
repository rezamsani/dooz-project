# Graph Report - dooz-project  (2026-11-29)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 1030 nodes · 2468 edges · 66 communities (35 shown, 31 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 35 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c52f8c4f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Morris Engine, Bots & Coach Review
- RoomCoordinator, LAN & 3x3 Engine
- Core Game Types & 3D Stage Config
- NPM Runtime Dependencies
- History Panel & Variant Timeline
- Color Palettes & Morris Board UI
- Android LAN Framing & Unit Tests
- NPM DevDependencies & Tooling
- App Root Orchestrator (app.ts)
- Android Store Billing Actions
- PlayerStats Service
- OnlineClient (WS & LAN State)
- App Bootstrap & DeviceStorage Allowlist
- Android TCP LAN Transport Plugin
- Android Wi-Fi IP & Subnet Resolver
- Avatar System & Gravatar
- Daily Challenge, I18n & ShareCard
- TwelveBilling Store Gating
- Express SSR & WebSocket Server
- SoundFx WebAudio Synthesizer
- Player Score, Coins & Dashboard
- Myket & Bazaar RSA Billing Plugin
- NPM Scripts & Workflows
- Dev Runner & Mobile Build Scripts
- PlayerJourney & Badges
- TypeScript Compiler Config
- ESLint Configuration
- RuntimeConfig URL & Origin Resolver
- Angular SSR Config & Routes
- Project Source ZIP Allowlist Exporter
- Angular Serve & Proxy Targets
- Dooz 2D 3x3 Board Component
- Angular Workspace Root Config
- Angular Build Configurations
- Angular SSR Build Options
- Capacitor Mobile Build Budget
- Project Settings & Env Overrides
- Capacitor & Express Core Packages
- Online Server Integration Test Suite
- Morris 2D Board Component
- ChoiceSheet Bottom-Sheet UI
- Angular Lint & Test Architects
- Three.js 3D Stage Component
- Android MainActivity Plugin Registry
- Angular App Project Metadata
- Rivalry & Identity Data Models
- RivalryStore Atomic Persistence
- Capacitor CLI Config
- LAN Invite Parser (IP:PORT/CODE)
- Online Test WebSocket Harness
- Player Profile Panel UI
- Round History & Score Records
- Mode & Variant Switchers
- PieceTray Remaining Pieces UI
- 3D Camera Presets

## God Nodes (most connected - your core abstractions)
1. `App` - 92 edges
2. `@angular/core` - 39 edges
3. `Player` - 36 edges
4. `OnlineClient` - 34 edges
5. `PlayerStats` - 32 edges
6. `getOpponent()` - 30 edges
7. `RoomCoordinator` - 29 edges
8. `LanTransportPlugin` - 25 edges
9. `DoozBillingPlugin` - 21 edges
10. `SoundFx` - 21 edges

## Surprising Connections (you probably didn't know these)
- `MorrisSearchPosition` --references--> `MorrisState`  [EXTRACTED]
  src/app/game/morris-engine.ts → src/app/game/morris.types.ts
- `App` --references--> `CellValue`  [EXTRACTED]
  src/app/app.ts → src/app/game/dooz.types.ts
- `App` --references--> `WinResult`  [EXTRACTED]
  src/app/app.ts → src/app/game/dooz.types.ts
- `App` --references--> `MorrisState`  [EXTRACTED]
  src/app/app.ts → src/app/game/morris.types.ts
- `App` --references--> `ChoiceOption`  [EXTRACTED]
  src/app/app.ts → src/app/ui/choice-sheet.ts

## Import Cycles
- None detected.

## Communities (66 total, 31 thin omitted)

### Community 0 - "Morris Engine, Bots & Coach Review"
Cohesion: 0.05
Nodes (63): createPreviewMorrisState(), BOTS, personalityMorris(), personalityMove(), win(), SEARCH_BY_BOT, CoachReview, reviewMorris() (+55 more)

### Community 1 - "RoomCoordinator, LAN & 3x3 Engine"
Cohesion: 0.05
Nodes (26): createEmptyBoard(), bytes(), checkLanStatus(), lanAvailable(), LanNetworkStatus, LanPlugin, LanSession, LanSettingsTarget (+18 more)

### Community 2 - "Core Game Types & 3D Stage Config"
Cohesion: 0.10
Nodes (41): PlayerAvatar, MorrisLesson, STAGE_ENV_CONFIG, StageEnvironmentConfig, AppliedMove, VariantEvolution, BoardRule, CellValue (+33 more)

### Community 3 - "NPM Runtime Dependencies"
Cohesion: 0.05
Nodes (38): dependencies, @angular/cdk@^21.0.0, @angular/common@^21.0.0, @angular/compiler@^21.0.0, @angular/core@^21.0.0, @angular/forms@^21.0.0, @angular/material@^21.0.0, @angular/platform-server@^21.0.0 (+30 more)

### Community 4 - "History Panel & Variant Timeline"
Cohesion: 0.10
Nodes (20): @angular/core, DoozHistoryPanel, HISTORY_ERAS, HistoryEra, VARIANT_EVOLUTION, EnvironmentOption, QuickEmote, ViewMode (+12 more)

### Community 5 - "Color Palettes & Morris Board UI"
Cohesion: 0.13
Nodes (19): BoardColorTokens, ColorSwatch, CURATED_COLOR_SWATCHES, getDefaultPieceHex(), hexToRgb(), hexToRgba(), mixHex(), normalizeHex() (+11 more)

### Community 6 - "Android LAN Framing & Unit Tests"
Cohesion: 0.11
Nodes (4): ExampleInstrumentedTest, LanFrames, ExampleUnitTest, LanFramesTest

### Community 7 - "NPM DevDependencies & Tooling"
Cohesion: 0.10
Nodes (28): devDependencies, @angular/build@^21.0.0, @angular/cli@^21.0.0, @angular/compiler-cli@^21.0.0, cross-env@^10.1.0, jsdom@^27.0.0, postcss@^8.5.3, tailwindcss@^4.1.12 (+20 more)

### Community 9 - "Android Store Billing Actions"
Cohesion: 0.21
Nodes (5): DoozBillingPlugin, Action, OFFER, PURCHASE, RESTORE

### Community 12 - "App Bootstrap & DeviceStorage Allowlist"
Cohesion: 0.13
Nodes (9): @angular/common, appConfig, routes, DeviceStorage, KEYS, NATIVE_PREFERENCES, NATIVE_STORAGE, NativePreferences (+1 more)

### Community 14 - "Android Wi-Fi IP & Subnet Resolver"
Cohesion: 0.15
Nodes (3): LanAddresses, WifiLink, LanAddressesTest

### Community 15 - "Avatar System & Gravatar"
Cohesion: 0.21
Nodes (9): AVATAR_ART_DIR, CARTOON_AVATARS, CartoonAvatar, cartoonAvatarUrl(), gravatarUrl(), hashGravatarEmail(), normalizeAvatar(), PlayerAvatarComponent (+1 more)

### Community 17 - "Daily Challenge, I18n & ShareCard"
Cohesion: 0.15
Nodes (7): @angular/forms, challengeCode(), ShareCard, I18n, Language, TITLES, MESSAGES

### Community 18 - "TwelveBilling Store Gating"
Cohesion: 0.14
Nodes (7): NATIVE_TWELVE_BILLING, Operation, plugin, native, TwelveBilling, TwelveBillingPlugin, TwelveStoreStatus

### Community 19 - "Express SSR & WebSocket Server"
Cohesion: 0.14
Nodes (13): ws, rooms, server, settings, origin(), publicRuntimeSettings(), angularApp, app (+5 more)

### Community 21 - "Player Score, Coins & Dashboard"
Cohesion: 0.21
Nodes (9): PlayerDashboard, COINS_PER_ROUND, count(), emptyRecord(), MatchOutcome, MatchResult, PlayerRecord, restoreRecord() (+1 more)

### Community 23 - "NPM Scripts & Workflows"
Cohesion: 0.13
Nodes (15): scripts, android:init, android:open, android:sync, build, build:mobile, dev, lint (+7 more)

### Community 24 - "Dev Runner & Mobile Build Scripts"
Cohesion: 0.14
Nodes (8): build, envFile, root, settings, compile, online, root, { webPort }

### Community 25 - "PlayerJourney & Badges"
Cohesion: 0.22
Nodes (4): BotId, initial(), Journey, PlayerJourney

### Community 26 - "TypeScript Compiler Config"
Cohesion: 0.14
Nodes (13): compilerOptions, allowJs, esModuleInterop, module, moduleResolution, noEmitOnError, outDir, rootDir (+5 more)

### Community 27 - "ESLint Configuration"
Cohesion: 0.17
Nodes (10): angular, {defineConfig}, eslint, tseslint, angular-eslint@21.1.0, eslint@^9.39.1, typescript-eslint@8.47.0, angular-eslint (+2 more)

### Community 28 - "RuntimeConfig URL & Origin Resolver"
Cohesion: 0.27
Nodes (4): @capacitor/core, onlineSocketUrl(), RuntimeConfig, serverOrigin()

### Community 29 - "Angular SSR Config & Routes"
Cohesion: 0.24
Nodes (7): @angular/platform-browser@^21.0.0, @angular/ssr@^21.0.0, @angular/platform-browser, @angular/ssr, config, serverConfig, serverRoutes

### Community 30 - "Project Source ZIP Allowlist Exporter"
Cohesion: 0.24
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

### Community 39 - "Capacitor & Express Core Packages"
Cohesion: 0.14
Nodes (8): @capacitor/app@^8.1.2, @capacitor/preferences@^8.0.0, express@^5.1.0, tslib@^2.3.0, @capacitor/app, @capacitor/preferences, express, tslib

### Community 43 - "Angular Lint & Test Architects"
Cohesion: 0.29
Nodes (7): architect, lint, test, builder, options, lintFilePatterns, builder

### Community 46 - "Angular App Project Metadata"
Cohesion: 0.33
Nodes (6): prefix, projectType, root, schematics, sourceRoot, app

### Community 47 - "Rivalry & Identity Data Models"
Cohesion: 0.33
Nodes (4): GuestIdentity, Journal, Meeting, Rivalry

### Community 51 - "Capacitor CLI Config"
Cohesion: 0.50
Nodes (3): config, @capacitor/cli@^8.0.0, @capacitor/cli

## Knowledge Gaps
- **3 isolated node(s):** `OFFER`, `PURCHASE`, `RESTORE`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 305 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `@angular/core` connect `History Panel & Variant Timeline` to `Morris Engine, Bots & Coach Review`, `Core Game Types & 3D Stage Config`, `NPM Runtime Dependencies`, `Color Palettes & Morris Board UI`, `NPM DevDependencies & Tooling`, `App Bootstrap & DeviceStorage Allowlist`, `Avatar System & Gravatar`, `Daily Challenge, I18n & ShareCard`, `TwelveBilling Store Gating`, `Player Score, Coins & Dashboard`, `RuntimeConfig URL & Origin Resolver`, `Angular SSR Config & Routes`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **What connects `OFFER`, `PURCHASE`, `RESTORE` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Morris Engine, Bots & Coach Review` be split into smaller, more focused modules?**
  _Cohesion score 0.05489171023151606 - nodes in this community are weakly interconnected._
- **Why does `App` connect `App Root Orchestrator (app.ts)` to `Morris Engine, Bots & Coach Review`, `Keyboard Shortcuts Handler`, `Core Game Types & 3D Stage Config`, `RoomCoordinator, LAN & 3x3 Engine`, `History Panel & Variant Timeline`, `PlayerStats Service`, `App Bootstrap & DeviceStorage Allowlist`, `Match Lifecycle Control`, `LAN Invite Parser (IP:PORT/CODE)`, `Replay & Timer Controls`, `Clipboard & Share Toast Helpers`, `Round History & Score Records`, `Mode & Variant Switchers`, `3D Camera Presets`, `Angular SSR Config & Routes`, `PlayerJourney & Badges`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `RoomCoordinator, LAN & 3x3 Engine` be split into smaller, more focused modules?**
  _Cohesion score 0.05393000573723465 - nodes in this community are weakly interconnected._
- **Why does `PlayerStats` connect `PlayerStats Service` to `History Panel & Variant Timeline`, `Color Palettes & Morris Board UI`, `App Bootstrap & DeviceStorage Allowlist`, `Daily Challenge, I18n & ShareCard`, `Player Score, Coins & Dashboard`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `Core Game Types & 3D Stage Config` be split into smaller, more focused modules?**
  _Cohesion score 0.09647058823529411 - nodes in this community are weakly interconnected._