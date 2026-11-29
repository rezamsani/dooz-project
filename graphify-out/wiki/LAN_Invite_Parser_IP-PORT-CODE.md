# LAN Invite Parser (IP:PORT/CODE)

> 4 nodes · cohesion 0.50

## Key Concepts

- **parseLanInvite()** (6 connections) — `src/app/game/lan-session.ts`
- **.joinWifiRoom()** (3 connections) — `src/app/app.ts`
- **.pasteAndJoinWifiRoom()** (3 connections) — `src/app/app.ts`
- **.reconnectWifiRoom()** (2 connections) — `src/app/app.ts`

## Relationships

- [App Root Orchestrator (app.ts)](App_Root_Orchestrator_app.ts.md) (3 shared connections)
- [RoomCoordinator, LAN & 3x3 Engine](RoomCoordinator,_LAN_&_3x3_Engine.md) (2 shared connections)
- [OnlineClient (WS & LAN State)](OnlineClient_WS_&_LAN_State.md) (1 shared connections)
- [History Panel & Variant Timeline](History_Panel_&_Variant_Timeline.md) (1 shared connections)
- [Core Game Types & 3D Stage Config](Core_Game_Types_&_3D_Stage_Config.md) (1 shared connections)

## Source Files

- `src/app/app.ts`
- `src/app/game/lan-session.ts`

## Audit Trail

- EXTRACTED: 11 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*