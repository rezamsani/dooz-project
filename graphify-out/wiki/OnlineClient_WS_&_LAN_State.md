# OnlineClient (WS & LAN State)

> 25 nodes · cohesion 0.17

## Key Concepts

- **OnlineClient** (34 connections) — `src/app/game/online-client.ts`
- **.send()** (17 connections) — `src/app/game/online-client.ts`
- **.disconnect()** (8 connections) — `src/app/game/online-client.ts`
- **.joinLocal()** (6 connections) — `src/app/game/online-client.ts`
- **.failLocal()** (5 connections) — `src/app/game/online-client.ts`
- **.beginLocal()** (4 connections) — `src/app/game/online-client.ts`
- **.hostLocal()** (4 connections) — `src/app/game/online-client.ts`
- **.joinRoom()** (4 connections) — `src/app/game/online-client.ts`
- **.clearJoinTimeout()** (3 connections) — `src/app/game/online-client.ts`
- **.createRoom()** (3 connections) — `src/app/game/online-client.ts`
- **.handleServerMessage()** (3 connections) — `src/app/game/online-client.ts`
- **.leaveRoom()** (3 connections) — `src/app/game/online-client.ts`
- **.openWebSocket()** (3 connections) — `src/app/game/online-client.ts`
- **.sendEmote()** (3 connections) — `src/app/game/online-client.ts`
- **.constructor()** (2 connections) — `src/app/game/online-client.ts`
- **.offerDraw()** (2 connections) — `src/app/game/online-client.ts`
- **.reportTimeout()** (2 connections) — `src/app/game/online-client.ts`
- **.requestRematch()** (2 connections) — `src/app/game/online-client.ts`
- **.resign()** (2 connections) — `src/app/game/online-client.ts`
- **.respondDraw()** (2 connections) — `src/app/game/online-client.ts`
- **.sendMorrisMove()** (2 connections) — `src/app/game/online-client.ts`
- **.sendMorrisPlace()** (2 connections) — `src/app/game/online-client.ts`
- **.sendMorrisRemove()** (2 connections) — `src/app/game/online-client.ts`
- **.sendThreeMove()** (2 connections) — `src/app/game/online-client.ts`
- **Injectable** (1 connections)

## Relationships

- [RoomCoordinator, LAN & 3x3 Engine](RoomCoordinator,_LAN_&_3x3_Engine.md) (9 shared connections)
- [Core Game Types & 3D Stage Config](Core_Game_Types_&_3D_Stage_Config.md) (9 shared connections)
- [History Panel & Variant Timeline](History_Panel_&_Variant_Timeline.md) (1 shared connections)
- [RuntimeConfig URL & Origin Resolver](RuntimeConfig_URL_&_Origin_Resolver.md) (1 shared connections)
- [LAN Invite Parser (IP:PORT/CODE)](LAN_Invite_Parser_IP-PORT-CODE.md) (1 shared connections)

## Source Files

- `src/app/game/online-client.ts`

## Audit Trail

- EXTRACTED: 66 (93%)
- INFERRED: 5 (7%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*