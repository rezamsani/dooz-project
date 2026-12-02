# AGENTS.md — Dooz Project Knowledge Graph & Architecture Map

> **Purpose**: Graph-first architectural map + Graphify knowledge-graph integration for AI coding agents.
> **Primary stack**: Angular 21 (Standalone + Signals + OnPush), TypeScript 5.9, Three.js, Express 5 + `ws` + `@angular/ssr`, Capacitor 8 (Android).
> **Human-readable Persian index**: [docs/PROJECT_INDEX.md](docs/PROJECT_INDEX.md) | **Visual plan**: [docs/visual-quality-plan.md](docs/visual-quality-plan.md)

---

## 1. Graphify Knowledge Graph (Use First)

This repository includes a local **Graphify** AST knowledge graph at [`graphify-out/`](graphify-out/) (**1,030 nodes · 2,468 edges · 66 labeled communities · 0 circular import cycles · ~42.3× token reduction**), configured to ignore `flutter/` and build artifacts via [`.graphifyignore`](.graphifyignore). Antigravity integration is installed at [`.agents/rules/graphify.md`](.agents/rules/graphify.md), [`.agents/workflows/graphify.md`](.agents/workflows/graphify.md), and [`.agents/skills/graphify/SKILL.md`](.agents/skills/graphify/SKILL.md).

### Agent Navigation Protocol
1. **Scoped Question / Impact Check (Cheapest)**: Run Graphify CLI before grepping or reading broad source files:
   - `graphify query "<question>"` — BFS subgraph within ~2,000 tokens (use `--dfs` to trace call chains, `--budget N` to expand).
   - `graphify explain "<Symbol>"` — neighbors and relations for any class, function, or file.
   - `graphify path "<A>" "<B>"` — shortest dependency/call path between two symbols.
   - `graphify affected "<Symbol>"` — reverse blast radius before modifying a hub or shared contract.
2. **Clustered Browse / Broad Review**:
   - [`graphify-out/wiki/index.md`](graphify-out/wiki/index.md) — 76 Markdown community & hub articles for agent browsing without opening raw source.
   - [`graphify-out/GRAPH_REPORT.md`](graphify-out/GRAPH_REPORT.md) — full audit report (community hubs, god nodes, surprising connections, knowledge gaps).
3. **Human Visual Explorers**:
   - [`graphify-out/graph.html`](graphify-out/graph.html) — interactive force-directed graph.
   - [`graphify-out/GRAPH_TREE.html`](graphify-out/GRAPH_TREE.html) — collapsible D3 hierarchy tree.
   - [`graphify-out/dooz-project-callflow.html`](graphify-out/dooz-project-callflow.html) — Mermaid architecture & call-flow views.
4. **Keeping Graphify Fresh After Edits**:
   - Run `graphify update .` (AST-only, zero LLM/API cost, SHA-256 incremental cache; preserves `.graphify_labels.json`).
   - To refresh wiki/tree/callflow exports after major refactors: `graphify export wiki && graphify tree && graphify export callflow-html .`

---

## 2. Scope & Noise-Filter Rules

- **Active codebase**: `src/` (Angular SPA + SSR/Express + WS server), `scripts/` (dev/mobile/test runners), `android/app/src/` (Capacitor Java plugins for TCP LAN & Myket/Bazaar billing), root config files.
- **Do NOT scan or edit unless explicitly asked**:
  - `flutter/` — secondary/legacy Flutter copy; excluded in `.graphifyignore`.
  - Generated/runtime directories: `node_modules/`, `dist/`, `out-tsc/`, `.angular/`, `.data/`, `android/app/build/`, `android/.gradle/`, `graphify-out/cache/`.

---

## 3. System & Runtime Topology

```mermaid
flowchart LR
  subgraph Client["Client Runtime (Browser / Capacitor WebView)"]
    APP["app.ts (2003L) + app.html"]
    ENG["Game & AI Engines<br/>dooz-engine / morris-engine / learning-engine / bot-personalities"]
    UI["2D Boards, Three.js 3D Stage & Feature Panels"]
    STORE["DeviceStorage<br/>(localStorage | Capacitor Preferences)"]
    NET["OnlineClient (online-client.ts)"]
    LAN["LanSession (lan-session.ts)"]
    BILL["TwelveBilling (twelve-billing.ts)"]
    APP --> ENG & UI & STORE & NET & BILL
    NET --> LAN
  end

  subgraph Android["Android Native (Capacitor 8)"]
    MAIN["MainActivity.java"]
    LANT["LanTransportPlugin.java<br/>(TCP + LanFrames + LanAddresses)"]
    BILLP["DoozBillingPlugin.java<br/>(store: myket/bazaar | standalone)"]
    MAIN --> LANT & BILLP
  end

  subgraph Server["Node.js Backend"]
    EXP["server.ts (Express 5 + @angular/ssr)<br/>/runtime-config.json, /api/health, /api/download-project"]
    DEVWS["dev-online-server.ts"]
    ROOMS["server-rooms.ts (OnlineRoomManager /api/ws)"]
    RIV["server-rivalries.ts (RivalryStore -> .data/rivalries.json)"]
    CFG["project-settings.cjs (appsettings.json + env)"]
    EXP --> ROOMS & CFG
    DEVWS --> ROOMS & CFG
    ROOMS --> RIV
    RIV --> CFG
  end

  COORD["room-coordinator.ts (Shared Authoritative Room Engine)"]

  NET <-->|"WebSocket /api/ws"| ROOMS
  LAN <-->|"Capacitor Bridge"| LANT
  BILL <-->|"Capacitor Bridge"| BILLP
  ROOMS --> COORD
  LAN --> COORD
```

**Core Trust Boundary**: `RoomCoordinator` (`src/app/game/room-coordinator.ts`) is the **single authoritative room engine** shared by both the Node.js WebSocket server (`src/server-rooms.ts`) and the Android LAN host (`src/app/game/lan-session.ts`). Clients never self-validate online/LAN moves; the host/server validates and broadcasts `RoomSnapshotDto`.

---

## 4. Module Dependency Graph (Verified Static Imports in `src/`)

```mermaid
flowchart TD
  subgraph Contracts["Core Contracts & Foundations (High Fan-In)"]
    DT["dooz.types.ts (20 deps)"]
    I18N["i18n.ts (17 deps) + messages.ts"]
    ICON["ui/dooz-icon.ts (9 deps)"]
    MT["morris.types.ts (8 deps)"]
    DEVST["device-storage.ts (7 deps)"]
    AVT["avatar.ts (7 deps)"]
    PAL["color-palette.ts (7 deps)"]
    OT["online.types.ts (5 deps)"]
    RCFG["runtime-config.ts (4 deps)"]
  end

  subgraph Engines["Game Rules, AI & Coaching"]
    DE["dooz-engine.ts"] --> DT
    ME["morris-engine.ts"] --> DE & MT & DT
    BOT["bot-personalities.ts"] --> DE & ME & DT & MT
    LEARN["learning-engine.ts"] --> DE & DT
    COACH["coach-review.ts"] --> LEARN & ME & DE & DT & MT
  end

  subgraph State["State, Progression & Audio"]
    SCORE["player-score.ts"]
    STATS["player-stats.ts"] --> DEVST & PAL & SCORE & DT
    PROF["player-profile.ts"] --> DEVST & AVT
    JRN["player-journey.ts"] --> DEVST & BOT & LEARN & STATS & SCORE & DT
    SFX["sound-fx.ts"] --> DEVST
  end

  subgraph Visuals["Boards, 3D Stage & UI Panels"]
    SVG["dooz-piece-svg.ts"] --> PAL & DT
    DB["dooz-board.ts"] --> SVG & PAL & DT & I18N
    MB["morris-board.ts"] --> SVG & ME & MT & PAL & DT & I18N
    TRAY["piece-tray.ts"] --> SVG & PAL & DT & I18N
    STAGE["dooz-3d-stage.ts (Three.js)"] --> DB & MB & TRAY & ME & MT & PAL & DT & I18N
    DAILY["daily-challenge.ts"] --> LEARN & DB & JRN & STATS & SHARE["share-card.ts"] & SFX
    JPAN["journey-panel.ts"] --> JRN & BOT & STATS & PAVT["player-avatar.ts"]
    DASH["player-dashboard.ts"] --> STATS & SCORE & PROF & PAVT
    PPAN["profile-panel.ts"] --> PROF & AVT & PAVT
    HIST["dooz-history-panel.ts"] --> DT & I18N & ICON
    CPICK["color-palette-picker.ts"] --> PAL & STATS & SFX
    RIVP["rivalry-panel.ts"] --> OT & I18N
  end

  subgraph Network["Multiplayer"]
    COORD["room-coordinator.ts"] --> DE & ME & OT & AVT & DT & MT
    LANS["lan-session.ts"] --> COORD & OT
    ONC["online-client.ts"] --> LANS & OT & RCFG & DEVST & AVT & DT
  end

  APP["app.ts (God Orchestrator: 33 local imports)"] --> Engines & State & Visuals & Network
  APP --> BILL["twelve-billing.ts"] & CHOICE["ui/choice-sheet.ts"]
```

---

## 5. God Nodes & Centrality Hotspots

### A. File-Level Coupling (Static Imports)
| File | Lines | Fan-In | Fan-Out | Role & Blast Radius |
| --- | ---: | ---: | ---: | --- |
| `src/app/app.ts` (+ `app.html`) | 2,003 | 2 | **33** | God orchestrator; owns signals, screen transitions, mode switching, AI timers, replay, and UI wiring. |
| `src/app/game/dooz.types.ts` | 158 | **20** | 1 | Core union types, board/environment themes, piece styles, quick emotes, record interfaces. |
| `src/app/i18n.ts` | 71 | **17** | 1 | `I18n` service, `TranslatePipe` (`t`), digit localization, RTL/LTR. Lazy-loads `messages.ts` (620L). |
| `src/app/ui/dooz-icon.ts` | 88 | 9 | 0 | SVG icon registry (`DoozIconName`). |
| `src/app/game/morris.types.ts` | 48 | 8 | 1 | `MorrisVariant`, `MorrisTurnAction`, `MorrisState`, `MorrisSnapshot`. |
| `src/app/game/morris-engine.ts` | 673 | 6 | 3 | 24-node Morris graph, mills, `PLACE`/`MOVE`/`REMOVE` phases, flying, alpha-beta AI. |
| `src/app/game/room-coordinator.ts` | 668 | 2 | 6 | Shared authoritative room engine for both Node WS (`server-rooms.ts`) and Android LAN (`lan-session.ts`). |
| `src/app/game/morris-board.ts` | 620 | 2 | 6 | Interactive 2D SVG board for 9/12 Morris. |
| `src/app/game/dooz-3d-stage.ts` | 442 | 1 | 8 | Three.js / perspective 3D board stage + `CameraPreset` (`TABLE` / `TOP` / `CINEMA`). |
| `src/app/game/online-client.ts` | 376 | 1 | 6 | Unified WebSocket + LAN signal-based client state machine. |
| `src/app/game/dooz-engine.ts` | 372 | 7 | 1 | 3×3 `CLASSIC` & `INFINITE` rules, win detection, minimax AI. |
| `src/app/game/device-storage.ts` | 93 | 7 | 0 | Storage layer (`localStorage` vs `Capacitor Preferences`) with **16-key native preload list**. |
| `src/project-settings.cjs` | 85 | 6 | 0 | Config loader (`appsettings.json` + env overrides) shared by Node servers and build/test scripts. |

### B. Symbol-Level God Nodes (Graphify AST Edges)
1. `App` — **92** edges (`src/app/app.ts`)
2. `@angular/core` — **39** edges
3. `Player` — **36** edges (`src/app/game/dooz.types.ts`)
4. `OnlineClient` — **34** edges (`src/app/game/online-client.ts`)
5. `PlayerStats` — **32** edges (`src/app/game/player-stats.ts`)
6. `getOpponent()` — **30** edges (`src/app/game/dooz-engine.ts`)
7. `RoomCoordinator` — **29** edges (`src/app/game/room-coordinator.ts`)
8. `LanTransportPlugin` — **25** edges (`android/.../LanTransportPlugin.java`)
9. `DoozBillingPlugin` — **21** edges (`android/.../DoozBillingPlugin.java`)
10. `SoundFx` — **21** edges (`src/app/game/sound-fx.ts`)
11. `checkWinner()` — **21** edges (`src/app/game/dooz-engine.ts`)
12. `DeviceStorage` — **19** edges (`src/app/game/device-storage.ts`)
13. `RoomSnapshotDto` — **19** edges (`src/app/game/online.types.ts`)
14. `CellValue` — **19** edges (`src/app/game/dooz.types.ts`)
15. `I18n` — **18** edges (`src/app/i18n.ts`)

---

## 6. Deep Domain Contracts & Flows

### A. App State Machine & Bootstrap (`app.config.ts` + `app.ts`)
- **Bootstrap (`app.config.ts`)**: Two `provideAppInitializer` hooks run before rendering:
  1. `RuntimeConfig.load()` — fetches `/runtime-config.json` (5s timeout; native Capacitor requires `https:` origin).
  2. `DeviceStorage.load().then(() => I18n.load())` — preloads native preferences, then loads `messages.ts` dynamically only if locale is `'en'` or `'ar'`.
- **Signal-driven Navigation** (`app.routes.ts` is intentionally empty):
  - `gameState`: `'TITLE_MENU' | 'PLAYING' | 'ROUND_SUMMARY'`
  - `homeTab`: `'play' | 'appearance' | 'stats' | 'daily' | 'history'`
  - `gameVariant`: `'THREE' | 'NINE' | 'TWELVE'` | `gameMode`: `'AI' | 'LOCAL_2P' | 'ONLINE' | 'LAN'` | `boardRule`: `'CLASSIC' | 'INFINITE'`

### B. Multiplayer Protocol & Authoritative Flow (`online.types.ts` + `room-coordinator.ts`)
```mermaid
sequenceDiagram
  participant C as Client (OnlineClient)
  participant T as Transport (WS /api/ws OR LanTransportPlugin TCP)
  participant H as Host (OnlineRoomManager OR LanSession)
  participant RC as RoomCoordinator

  C->>T: session:hello (token?) / room:create / room:join
  T->>H: forward JSON (max 4096 bytes)
  H->>RC: identify guest + create/join room
  RC-->>C: session:welcome (token, playerId) + room:state (RoomSnapshotDto, yourRole)
  C->>T: room:move_three | room:morris_place/move/remove | room:draw_* | room:rematch | room:resign | room:timeout | room:emote
  T->>H: dispatch
  H->>RC: validate turn, phase & rules
  RC-->>C: broadcast RoomSnapshotDto (both peers)
```
- **LAN specifics (`lan-session.ts` + `LanTransportPlugin.java`)**:
  - Invite format parsed by `parseLanInvite`: `IP:PORT/CODE` (private IPv4 only: `10.x`, `172.16-31.x`, `192.168.x`; Persian/Arabic digits normalized).
  - Guest phone cannot send `room:create` on host; reconnect reuses `lastGuestIdentity` per `IP:PORT/CODE` via `session:hello`.
  - Framing (`LanFrames.java`): length-prefixed UTF-8 TCP frames (max 128 KB native frame, 4 KB JSON message cap in `LanSession`/`WebSocketServer`).
- **Online persistence (`server-rivalries.ts`)**: `RivalryStore` stores SHA-256 hashed guest tokens and head-to-head series/recent results atomically (`writeFileSync` → `fsyncSync` → `renameSync`) in `.data/rivalries.json`.

### C. Bot Roster & Search Depth (`bot-personalities.ts`)
| Bot ID | Name | Difficulty | Unlock Coins | 3×3 Depth (`CLASSIC` / `INFINITE`) | Morris Depth / Max Positions |
| --- | --- | --- | ---: | --- | --- |
| `baran` | بارانِ برق‌پا | `EASY` | 0 | `EASY` (55% immediate win check) | `EASY` |
| `simin` | سیمینِ سپردار | `MEDIUM` | 1 | `MEDIUM` (checks immediate win/block) | 1-ply `evaluateMorrisBoard` − 35×threats |
| `rostam` | رستمِ دام‌گذار | `HARD` | 2 | `3` / `5` | depth `2` / `2400` |
| `azar` | آذرِ دودام | `HARD` | 5 | `5` / `7` | depth `3` / `4500` |
| `zal` | زالِ هفت‌خوان | `HARD` | 9 | `7` / `8` | depth `4` / `8500` |
| `simorgh` | سیمرغِ دوربین | `HARD` | 15 | `9` / `10` | depth `5` / `14000` |

### D. Persistence & Storage Keys (`device-storage.ts`)
- On **Android native**, `DeviceStorage.load()` **only preloads the 16 keys in `KEYS`** from `Capacitor Preferences` (migrating from `localStorage` if absent) into an in-memory `cache`, serializing async writes in `this.queue` and guarding unreadable keys (`this.unread`) from overwrite. **Any new persistent key must be added to `KEYS` in `src/app/game/device-storage.ts`**, otherwise `getItem()` returns `null` on Android.
- **16 Registered Keys**:
  - `dooz_language_v1`, `dooz_player_stats_v1`, `dooz_profile_v1`, `dooz_board_theme_v1`, `dooz_color_mode_v1`, `dooz_environment_theme_v1`, `dooz_piece_style_v1`, `dooz_view_mode_v1`, `dooz_custom_x_color_v1`, `dooz_custom_o_color_v1`, `dooz_custom_board_color_v1`, `dooz_journey_v1`, `dooz_online_session_v1`, `dooz_sound_muted`, `dooz_sound_style_v1`, `dooz_ai_starter_v1`.

---

## 7. Change-Impact Matrix (Where to Edit)

| Task / Feature | Primary Files | Coupled Files / Side Effects | Verify With |
| --- | --- | --- | --- |
| 3×3 Classic/Infinite rules or AI | `src/app/game/dooz-engine.ts` | `learning-engine.ts`, `bot-personalities.ts`, `room-coordinator.ts` | `npm test -- --watch=false` |
| 9/12 Morris rules, mills, flying, AI | `src/app/game/morris-engine.ts` | `morris-board.ts`, `dooz-3d-stage.ts`, `coach-review.ts`, `room-coordinator.ts` | `npm test -- --watch=false` |
| Bot roster, unlock coins, AI depths | `src/app/game/bot-personalities.ts` | `player-journey.ts`, `journey-panel.ts` | `player-journey.spec.ts` |
| Main screens, game flow, shortcuts | `src/app/app.ts`, `src/app/app.html` | `app.css`, `visual-refresh.css` | `app.spec.ts` |
| Online WS / LAN protocol & room state | `online.types.ts`, `room-coordinator.ts` | `online-client.ts`, `server-rooms.ts`, `lan-session.ts` | `npm run test:online` + `lan-session.spec.ts` |
| 2D / 3D board visuals, pieces, themes | `dooz-board.ts`, `morris-board.ts`, `dooz-3d-stage.ts`, `dooz-piece-svg.ts`, `color-palette.ts` | `player-stats.ts`, `dooz.types.ts` | `npm run build` |
| Daily puzzle, Tehran clock, PNG share | `daily-challenge.ts`, `learning-engine.ts`, `share-card.ts` | `player-journey.ts` (`BADGES`: `daily_3`, `daily_7`) | `learning-engine.spec.ts` |
| Post-game Coach Review | `coach-review.ts` | `learning-engine.ts` (`reviewThree`), `morris-engine.ts` (`reviewMorris`) | `learning-engine.spec.ts` |
| Persistent settings / stats / coins | `device-storage.ts`, `player-stats.ts`, `player-score.ts` | Register new keys in `KEYS` in `device-storage.ts` | `device-storage.spec.ts`, `player-score.spec.ts` |
| Translations (`fa` / `en` / `ar`) & RTL | `src/app/i18n.ts`, `src/app/messages.ts` | Keys in templates are literal Persian strings (`{{ 'متن' \| t }}`) | `app.spec.ts` |
| Android LAN / Myket & Bazaar Billing | `android/app/src/.../ir/rezamsanitrrga/dooz/*.java`, `android/app/build.gradle` | `lan-session.ts`, `twelve-billing.ts`, `appsettings.json` | `npm run android:sync` + Gradle |
| Ports, URLs, SSR, source ZIP export | `src/project-settings.cjs`, `src/server.ts`, `src/server-zip.ts` | `appsettings.example.json`, `proxy.conf.cjs`, `runtime-config.ts` | `runtime-config.spec.ts` |

---

## 8. Critical Invariants & Gotchas

1. **`TwelveBilling.canPlay` gating (`twelve-billing.ts`)**: `TWELVE` requires `NATIVE_TWELVE_BILLING` on Android with an RSA-verified purchase (`myket`/`bazaar` Gradle flavors). Web and `standalone` Android builds keep `TWELVE` locked.
2. **Source ZIP allowlist (`server-zip.ts`)**: `/api/download-project` only archives files explicitly listed in `ALLOWED_ROOT_FILES` and `ALLOWED_DIRS` (`src`, `public`, `scripts`).
3. **Dual compilation boundary for Online Server**: `tsconfig.online.json` compiles `src/server*.ts`, `src/dev-online-server.ts`, and `src/app/game/room-coordinator.ts` to `out-tsc/online-server/`. Changes to those files require restarting `serve:online` / `npm start`.
4. **`appsettings.json` is gitignored**: Copy `appsettings.example.json` for local overrides. Env overrides: `PORT`, `DOOZ_DATA_DIR`, `DOOZ_ONLINE_PORT`, `DOOZ_ONLINE_URL`, `DOOZ_PUBLIC_WEB_URL`.
5. **Daily challenge timezone**: `tehranDay` (`Asia/Tehran`) anchors daily puzzles; archive puzzles (`?puzzle=YYYY-MM-DD`) do not count toward daily streak (`onDay`).
6. **Persian-keyed i18n**: Template keys are literal Persian strings; `messages.ts` maps `{ [fa]: [en, ar] }`. `fa`/`ar` set `dir="rtl"`, `en` sets `dir="ltr"`.
7. **Git commit & push policy**: **NEVER run `git commit` or `git push` without explicit user permission.** Wait for the user to explicitly request committing or pushing.

---

## 9. Commands & Verification Suite

| Action | Command | Coverage / Notes |
| --- | --- | --- |
| Dev (Web + Online WS) | `npm start` | Runs `scripts/start-dev.mjs` → Web on `:3000`, Online WS on `:4201` (proxied) |
| Dev (LAN-accessible) | `npm run dev` | Binds `0.0.0.0` |
| Online WS server only | `npm run serve:online` | Compiles `tsconfig.online.json` → `out-tsc/online-server/dev-online-server.js` |
| Angular unit tests | `npm test -- --watch=false` | Vitest across 10 specs: `app`, `runtime-config`, `avatar`, `device-storage`, `lan-session`, `learning-engine`, `online-client`, `player-journey`, `player-score`, `twelve-billing` |
| Online server tests | `npm run test:online` | `node --test scripts/online-server.test.mjs` |
| Lint | `npm run lint` | `ng lint` (`eslint.config.js`) |
| Production web build | `npm run build` | Angular SSR + browser bundle |
| Mobile build + Android sync | `npm run android:sync` | Runs `scripts/build-mobile.mjs` (writes `runtime-config.json`) + `cap sync android` |
| Android store APKs | `.\gradlew.bat :app:assembleMyketRelease :app:assembleBazaarRelease` | Run inside `android/` (debug standalone: `:app:assembleStandaloneDebug`) |
| Graphify incremental update | `graphify update .` | Re-indexes changed code files locally via tree-sitter (no LLM needed) |
