# RoomCoordinator, LAN & 3x3 Engine

> 84 nodes · cohesion 0.05

## Key Concepts

- **RoomCoordinator** (29 connections) — `src/app/game/room-coordinator.ts`
- **lan-session.ts** (25 connections) — `src/app/game/lan-session.ts`
- **.handleMessage()** (16 connections) — `src/app/game/room-coordinator.ts`
- **LanSession** (14 connections) — `src/app/game/lan-session.ts`
- **lan-session.spec.ts** (14 connections) — `src/app/game/lan-session.spec.ts`
- **.createRoom()** (14 connections) — `src/app/game/room-coordinator.ts`
- **ClientWsMessage** (12 connections) — `src/app/game/online.types.ts`
- **.broadcastRoomState()** (12 connections) — `src/app/game/room-coordinator.ts`
- **LanPlugin** (11 connections) — `src/app/game/lan-session.ts`
- **.host()** (11 connections) — `src/app/game/lan-session.ts`
- **LocalTestTransport** (10 connections) — `src/app/game/lan-session.spec.ts`
- **.getRoomAndRole()** (10 connections) — `src/app/game/room-coordinator.ts`
- **sendJson()** (10 connections) — `src/app/game/room-coordinator.ts`
- **.finishRoomRound()** (9 connections) — `src/app/game/room-coordinator.ts`
- **.handleRematch()** (9 connections) — `src/app/game/room-coordinator.ts`
- **.handleThreeMove()** (9 connections) — `src/app/game/room-coordinator.ts`
- **.joinRoom()** (9 connections) — `src/app/game/room-coordinator.ts`
- **.prepare()** (8 connections) — `src/app/game/lan-session.ts`
- **.handleMorrisAction()** (8 connections) — `src/app/game/room-coordinator.ts`
- **.join()** (7 connections) — `src/app/game/lan-session.ts`
- **.onPacket()** (7 connections) — `src/app/game/lan-session.ts`
- **.send()** (7 connections) — `src/app/game/lan-session.ts`
- **.receive()** (7 connections) — `src/app/game/room-coordinator.ts`
- **createEmptyBoard()** (6 connections) — `src/app/game/dooz-engine.ts`
- **.detachSocket()** (6 connections) — `src/app/game/room-coordinator.ts`
- *... and 59 more nodes in this community*

## Relationships

- [Core Game Types & 3D Stage Config](Core_Game_Types_&_3D_Stage_Config.md) (31 shared connections)
- [Morris Engine, Bots & Coach Review](Morris_Engine,_Bots_&_Coach_Review.md) (14 shared connections)
- [OnlineClient (WS & LAN State)](OnlineClient_WS_&_LAN_State.md) (9 shared connections)
- [Express SSR & WebSocket Server](Express_SSR_&_WebSocket_Server.md) (4 shared connections)
- [History Panel & Variant Timeline](History_Panel_&_Variant_Timeline.md) (3 shared connections)
- [RuntimeConfig URL & Origin Resolver](RuntimeConfig_URL_&_Origin_Resolver.md) (2 shared connections)
- [LAN Invite Parser (IP:PORT/CODE)](LAN_Invite_Parser_IP-PORT-CODE.md) (2 shared connections)
- [Avatar System & Gravatar](Avatar_System_&_Gravatar.md) (2 shared connections)
- [App Root Orchestrator (app.ts)](App_Root_Orchestrator_app.ts.md) (1 shared connections)
- [RivalryStore Atomic Persistence](RivalryStore_Atomic_Persistence.md) (1 shared connections)

## Source Files

- `src/app/app.ts`
- `src/app/game/dooz-engine.ts`
- `src/app/game/lan-session.spec.ts`
- `src/app/game/lan-session.ts`
- `src/app/game/online-client.ts`
- `src/app/game/online.types.ts`
- `src/app/game/room-coordinator.ts`
- `src/server-rooms.ts`

## Audit Trail

- EXTRACTED: 228 (89%)
- INFERRED: 29 (11%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*