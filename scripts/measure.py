"""From repository root run python -m scripts.measure."""

from pathlib import Path
import json
from backend.app.main import begin, SCENARIOS
from backend.app.simulation import Simulation

out = Path("docs/results")
runs = {}
for case in SCENARIOS:
    sim = Simulation(case)
    stages = {}
    for t in range(16):
        state = sim.snapshot()
        stages.setdefault(state["stage"], state)
        sim.step()
    runs[case] = stages
    print(case, state["stage"], state["metrics"]["percent"], flush=True)
    (out / "runs.json").write_text(
        json.dumps(runs, allow_nan=False, indent=1), encoding="utf8"
    )
pair = begin(scenario="single", mode="Compare", duration=600, manual=120)["comparison"]
(out / "comparison.json").write_text(json.dumps(pair, indent=2))
