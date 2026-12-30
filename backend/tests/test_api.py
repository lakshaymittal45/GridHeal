from fastapi.testclient import TestClient
from backend.app.main import app


def test_socket():
    with TestClient(app) as c, c.websocket_connect("/ws/simulation") as w:
        assert len(w.receive_json()["nodes"]) == 15
        assert c.post("/api/faults/inject", json={}).status_code == 422
        assert (
            c.post(
                "/api/scenarios/run",
                json={"scenario": "single", "mode": "Compare", "duration": 150},
            ).json()["comparison"]["Automatic"]["ens"]
            > 0
        )
        assert w.receive_json()["faults"] == ["FA1"]
        assert c.post("/api/simulation/pause").json()["running"] == False
        assert (
            c.post("/api/switches/FA1/operate", json={"closed": True}).status_code
            == 409
        )
        for fmt in ["results", "events", "nodes", "summary"]:
            assert c.get("/api/reports/export?format=" + fmt).content
        assert c.post("/api/simulation/reset").json()["metrics"]["offline"] == 0
