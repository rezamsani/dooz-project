# RivalryStore Atomic Persistence

> 6 nodes · cohesion 0.53

## Key Concepts

- **RivalryStore** (8 connections) — `src/server-rivalries.ts`
- **.record()** (3 connections) — `src/server-rivalries.ts`
- **.save()** (3 connections) — `src/server-rivalries.ts`
- **.history()** (2 connections) — `src/server-rivalries.ts`
- **.identify()** (2 connections) — `src/server-rivalries.ts`
- **.constructor()** (1 connections) — `src/server-rivalries.ts`

## Relationships

- [RoomCoordinator, LAN & 3x3 Engine](RoomCoordinator,_LAN_&_3x3_Engine.md) (1 shared connections)
- [Express SSR & WebSocket Server](Express_SSR_&_WebSocket_Server.md) (1 shared connections)
- [Rivalry & Identity Data Models](Rivalry_&_Identity_Data_Models.md) (1 shared connections)

## Source Files

- `src/server-rivalries.ts`

## Audit Trail

- EXTRACTED: 11 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*