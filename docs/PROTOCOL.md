# Atelier state protocol v2

Transport: local WebSocket `ws://127.0.0.1:4173/ws`, JSON UTF-8. Read-only renderer connection; mutations go through same-origin JSON HTTP routes on the operator page. The server listens on loopback only.

Every 200 ms the backend sends a complete snapshot:

```json
{
  "type": "state",
  "version": 2,
  "connection": {"mode":"demo","status":"demo","username":"","message":"Sự kiện mẫu"},
  "paused": false,
  "elapsed": 3.2,
  "roundSeconds": 18,
  "revealSeconds": 14,
  "current": {"id":"round-id","person":{"id":"user-id","name":"An","avatar":"/api/avatar/token","priority":false,"royal":false,"seed":0},"finished":false},
  "queue": [],
  "recent": [],
  "effects": [],
  "completed": 0,
  "hearts": 30,
  "heartTotal": 30,
  "heartGoal": 1000,
  "rules": {"likeJoinThreshold":30,"normalPerPriority":2,"giftPriorityDiamonds":10,"giftRoyalDiamonds":100}
}
```

`current` may be null. `queue` is already ordered using the regular/priority fairness rule. The renderer never advances the queue itself. On reconnect it uses the latest full snapshot. Effects have unique `id`, `kind`, `name`, `count`, `at` fields; clients deduplicate by ID. Old effects expire after 6.5 seconds. `avatar` is a same-origin proxy route (or empty for demo assets), not a third-party URL. Renderers interpolate at most 400 ms between server snapshots, and stop interpolation when paused or disconnected.

POST routes: `/api/connect` `{username}`, `/api/disconnect`, `/api/demo`, `/api/event` `{type,name,text,count,gift}`, `/api/demo-avatar` `{name,image}`, `/api/control` `{action:"pause",paused:true}`. Event and image injection are only enabled in demo mode. All accept JSON. Reading `/api/state` returns the same snapshot as WebSocket.

TikTok `chat`, `like`, and `gift` packets are normalized in `lib/tiktok-event.js` for connector 2.5/proto v3. Only terminal combo events are applied; combo group IDs and message IDs deduplicate replayed delivery. Player identity uses the TikTok user ID, not nickname. Sample names use synthetic IDs and never impersonate a real connection.

`audio: {enabled: boolean, volume: number}` is included in snapshots. Operator POST `/api/control` accepts `{action:"audio",enabled:true,volume:0.55}` (0–1). Preference survives demo resets in the current server process. A browser still requires a user gesture to unlock Web Audio when autoplay is blocked.
