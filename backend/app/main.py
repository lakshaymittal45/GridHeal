import asyncio, os, json
from contextlib import asynccontextmanager
from typing import Literal
import pandas as pd
from pydantic import BaseModel, Field, ConfigDict
from fastapi import FastAPI, HTTPException, WebSocket, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from .simulation import Simulation, SCENARIOS


class Options(BaseModel):
    model_config = ConfigDict(extra="forbid")
    mode: Literal["Auto", "Manual", "Compare"] = "Auto"
    delay: int = Field(0, ge=0, le=60)
    manual: int = Field(120, ge=1, le=3600)
    duration: int = Field(600, ge=1, le=7200)
    speed: Literal[1, 2, 4, 8] = 1


class Fault(Options):
    kind: Literal[
        "Single line to ground",
        "Line to line",
        "Double line to ground",
        "Three phase",
        "Feeder outage",
        "Transformer outage",
        "Overload",
    ]
    target: str


class Case(Options):
    scenario: str


class Switch(BaseModel):
    closed: bool


class Speed(BaseModel):
    speed: Literal[1, 2, 4, 8] = 1


class State(BaseModel):
    model_config = ConfigDict(extra="allow")
    nodes: list[dict]
    edges: list[dict]
    metrics: dict
    stage: str
    time: int
    events: list[dict]


sim = Simulation()
version = 0
comparison = None


def snapshot():
    return dict(**sim.snapshot(), version=version, comparison=comparison)


def update():
    global version
    version += 1
    return snapshot()


def begin(**kw):
    global sim, comparison
    new = Simulation(**kw)
    pair = None
    if new.mode == "Compare" and new.fault:
        pair = {}
        for name in ["Conventional", "Automatic"]:
            trial = Simulation(
                **{**kw, "mode": "Manual" if name == "Conventional" else "Auto"}
            )
            for _ in range(trial.duration):
                if (
                    name == "Conventional"
                    and trial.t >= trial.manual
                    and trial.stage == "Isolated"
                ):
                    # Same verified switching plan, dispatched by the operator.
                    trial.heal()
                trial.step()
                if trial.stage == "Repaired":
                    break
            pair[name] = trial.snapshot()["metrics"]
    sim, comparison = new, pair
    return update()


async def clock():
    while True:
        await asyncio.sleep(1 / sim.speed)
        if sim.running:
            try:
                sim.step()
            except ValueError as exc:
                sim.running = False
                sim.log(str(exc))
            update()


@asynccontextmanager
async def lifespan(app):
    task = asyncio.create_task(clock())
    yield
    task.cancel()


app = FastAPI(title="GridHeal", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv(
        "ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(","),
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.exception_handler(ValueError)
async def invalid(request, exc):
    return JSONResponse({"detail": str(exc)}, 409)


@app.get("/api/health")
async def health():
    return {"ok": True}


@app.get("/api/grid", response_model=State)
async def grid():
    return snapshot()


@app.get("/api/grid/components")
async def components():
    return sim.r["nodes"] + sim.r["edges"]


@app.get("/api/grid/components/{id}")
async def component(id: str):
    for item in await components():
        if item["id"] == id:
            return {**item, "fault": id in sim.fault}
    raise HTTPException(404, "Unknown component")


@app.get("/api/grid/topology")
@app.get("/api/grid/measurements")
async def topology():
    return sim.r | {"faults": sorted(sim.fault)}


@app.get("/api/scenarios")
async def scenarios():
    return SCENARIOS


@app.post("/api/scenarios/run", response_model=State)
async def run(body: Case):
    return begin(**body.model_dump())


@app.post("/api/faults/inject", response_model=State)
async def inject(body: Fault):
    return begin(
        scenario="single", targets=[body.target], **body.model_dump(exclude={"target"})
    )


@app.post("/api/faults/clear", response_model=State)
async def clear():
    sim.clear()
    return update()


@app.post("/api/simulation/reset", response_model=State)
async def reset():
    return begin()


@app.post("/api/simulation/start", response_model=State)
async def start(body: Speed | None = None):
    if body:
        sim.speed = body.speed
    sim.running = True
    return update()


@app.post("/api/simulation/pause", response_model=State)
async def pause():
    sim.running = False
    return update()


@app.post("/api/simulation/step", response_model=State)
async def step():
    sim.running = False
    sim.step()
    return update()


@app.post("/api/healing/execute", response_model=State)
async def heal():
    sim.heal()
    return update()


@app.post("/api/switches/{id}/operate", response_model=State)
async def operate(id: str, body: Switch):
    sim.operate(id, body.closed)
    return update()


@app.get("/api/analytics")
async def analytics():
    return snapshot()["metrics"] | {"loss": sim.r["loss"], "comparison": comparison}


@app.get("/api/events")
async def events():
    return sim.events


@app.get("/api/reports/export")
async def export(format: Literal["events", "nodes", "results", "summary"] = "results"):
    s = snapshot()
    if format in ["events", "nodes"]:
        content = pd.DataFrame(s[format]).to_csv(index=False)
        ext = "csv"
    elif format == "results":
        content = json.dumps(s, indent=2)
        ext = "json"
    else:
        content = (
            f"GridHeal | {sim.scenario} | {sim.stage} | {sim.t} simulated seconds\nMW, kW losses, kWh ENS, SAIDI minutes, computation ms\n"
            + json.dumps(await analytics(), indent=2)
        )
        ext = "txt"
    return Response(
        content,
        headers={"Content-Disposition": f'attachment; filename="{format}.{ext}"'},
    )


@app.websocket("/ws/simulation")
async def socket(ws: WebSocket):
    await ws.accept()
    sent = -1
    while True:
        if sent != version:
            sent = version
            await ws.send_json(snapshot())
        try:
            if (await asyncio.wait_for(ws.receive(), 0.1))[
                "type"
            ] == "websocket.disconnect":
                break
        except asyncio.TimeoutError:
            pass
