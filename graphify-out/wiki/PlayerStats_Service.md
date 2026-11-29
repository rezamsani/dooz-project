# PlayerStats Service

> 25 nodes · cohesion 0.15

## Key Concepts

- **PlayerStats** (32 connections) — `src/app/game/player-stats.ts`
- **.writeStorage()** (7 connections) — `src/app/game/player-stats.ts`
- **AiStarterMode** (5 connections) — `src/app/game/dooz.types.ts`
- **.setColorMode()** (5 connections) — `src/app/game/player-stats.ts`
- **.applyColorModeClass()** (4 connections) — `src/app/game/player-stats.ts`
- **.completeRound()** (4 connections) — `src/app/game/player-stats.ts`
- **.loadFromStorage()** (4 connections) — `src/app/game/player-stats.ts`
- **.persistStats()** (4 connections) — `src/app/game/player-stats.ts`
- **.recordMatchOutcome()** (4 connections) — `src/app/game/player-stats.ts`
- **.setBoardTheme()** (4 connections) — `src/app/game/player-stats.ts`
- **.setEnvironment()** (4 connections) — `src/app/game/player-stats.ts`
- **.setViewMode()** (4 connections) — `src/app/game/player-stats.ts`
- **.canCompleteRound()** (3 connections) — `src/app/game/player-stats.ts`
- **.constructor()** (3 connections) — `src/app/game/player-stats.ts`
- **.recordRoundCompletion()** (3 connections) — `src/app/game/player-stats.ts`
- **.resetStats()** (3 connections) — `src/app/game/player-stats.ts`
- **.setAiStarterMode()** (3 connections) — `src/app/game/player-stats.ts`
- **.setCustomColor()** (3 connections) — `src/app/game/player-stats.ts`
- **.setPieceStyle()** (3 connections) — `src/app/game/player-stats.ts`
- **.setAiStarterMode()** (2 connections) — `src/app/app.ts`
- **.beginOnlineMatch()** (2 connections) — `src/app/game/player-stats.ts`
- **.resetCustomColors()** (2 connections) — `src/app/game/player-stats.ts`
- **.toggleColorMode()** (2 connections) — `src/app/game/player-stats.ts`
- **.toggleViewMode()** (2 connections) — `src/app/game/player-stats.ts`
- **Injectable** (1 connections)

## Relationships

- [Player Score, Coins & Dashboard](Player_Score,_Coins_&_Dashboard.md) (7 shared connections)
- [Color Palettes & Morris Board UI](Color_Palettes_&_Morris_Board_UI.md) (7 shared connections)
- [History Panel & Variant Timeline](History_Panel_&_Variant_Timeline.md) (6 shared connections)
- [Core Game Types & 3D Stage Config](Core_Game_Types_&_3D_Stage_Config.md) (2 shared connections)
- [App Root Orchestrator (app.ts)](App_Root_Orchestrator_app.ts.md) (1 shared connections)
- [Daily Challenge, I18n & ShareCard](Daily_Challenge,_I18n_&_ShareCard.md) (1 shared connections)
- [App Bootstrap & DeviceStorage Allowlist](App_Bootstrap_&_DeviceStorage_Allowlist.md) (1 shared connections)

## Source Files

- `src/app/app.ts`
- `src/app/game/dooz.types.ts`
- `src/app/game/player-stats.ts`

## Audit Trail

- EXTRACTED: 69 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*