import pytest
from backend.app.simulation import Simulation, BASE
from backend.app.network import pp


@pytest.mark.parametrize(
    "case",
    [
        "normal",
        "single",
        "transformer",
        "multiple",
        "peak",
        "solar",
        "limited",
        "delay",
    ],
)
def test_grid(case):
    s = Simulation(case)
    if case == "peak":
        assert "FA1" in s.r["issues"]
    for _ in range(5):
        s.step()
    if case == "delay":
        assert s.stage == "Detected"
        for _ in range(10):
            s.step()
    m = s.snapshot()["metrics"]
    assert not s.fault & s.on and not s.r["issues"]
    if case in ("single", "transformer", "delay"):
        assert m["percent"] == 100 and s.on - BASE
    if case == "multiple":
        assert s.stage == "No transfer" and m["offline"] == m["customers"]
    if case == "limited":
        assert m["critical"] == 100 and 0 < m["percent"] < 100
    if case == "solar":
        assert s.r["solar"] == pytest.approx(0.11)
    if case == "normal":
        assert m["minimum"] >= 0.95 and m["offline"] == 0
    s.clear()
    assert s.on == BASE


def test_manual():
    s = Simulation("single", mode="Manual")
    s.step()
    s.step()
    with pytest.raises(ValueError):
        s.operate("FA1", True)
    s.operate("X1", True)
    with pytest.raises(ValueError):
        s.operate("X2", True)
    assert s.snapshot()["metrics"]["offline"] == 0


def test_failure(monkeypatch):
    s = Simulation("single")

    def fail(*args, **kwargs):
        raise pp.LoadflowNotConverged()

    monkeypatch.setattr(pp, "runpp", fail)
    for _ in range(5):
        s.step()
    assert (
        s.stage == "No transfer"
        and s.audit
        and all("converge" in x["reject"] for x in s.audit)
    )
