# GridHeal API

[Interactive API](http://127.0.0.1:8000/docs) · [Schema](http://127.0.0.1:8000/openapi.json)

Use JSON bodies. Command responses contain a full state. All paths below are relative to /api except the socket. Commands are serialized in a single process.

|Operation|Meaning or example body|
|---|---|
|GET /health|Ready after initial solve|
|GET /grid|Nodes, edges, alerts, metrics, stages, version, time and comparison|
|GET /grid/components|Combined device list|
|GET /grid/components/{id}|One bus or branch, e.g. FA1|
|GET /grid/measurements|Operating point including losses|
|GET /grid/topology|Same data with endpoint and switch fields|
|GET /scenarios|Scenario ID to title mapping|
|POST /scenarios/run|{"scenario":"limited","mode":"Auto"}|
|POST /faults/inject|{"target":"FA1","kind":"Feeder outage","mode":"Compare","manual":120,"duration":600,"delay":0,"speed":1}|
|POST /faults/clear|Normalize after repair|
|POST /simulation/start|Optional {"speed":2}|
|POST /simulation/pause|Freeze|
|POST /simulation/reset|Fresh normal state|
|POST /simulation/step|Pause and advance 1 s|
|POST /healing/execute|Evaluate a transfer, applied on next step|
|POST /switches/{id}/operate|{"closed":true}|
|GET /analytics|Run metrics with loss and optional paired comparison|
|GET /events|Ordered event list|
|GET /reports/export?format=events|events or nodes for CSV, results for JSON, summary for TXT|
|WS /ws/simulation|Initial full snapshot and changed revisions|

Modes are Auto, Manual and Compare. Delay is 0–60 s, assumed manual dispatch 1–3600 s, duration 1–7200 s and speed 1, 2, 4 or 8. Scenario IDs are normal, single, transformer, multiple, peak, solar, limited and delay. Injection is always a new run. See /docs for exact case-sensitive fault names.

A bus includes id, name, x, z, v (pu), kv, live, p (MW, positive consumption), q (MVAr), count, demand and priority. Edges include a, b, closed, live, loading (%), amps, p and q at end a. Faults and pending list branch IDs. Issues list voltage and loading violations. Losses are kW and solar is MW. ENS is kWh, SAIDI minutes, SAIFI interruptions per account, compute milliseconds, outage seconds with interrupted customers. Audit contains AC trials, switch changes and rejection reasons. Graph-only rejections are skipped.

HTTP 404 indicates a missing component, 409 a domain rejection and 422 an invalid input. See the detail field. Reset and new runs affect every connected client. Snapshot versions are local to the process lifetime.
