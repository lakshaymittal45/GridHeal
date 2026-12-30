import json
from pathlib import Path
import networkx as nx
import numpy as np
import pandapower as pp

DATA = Path(__file__).resolve().parents[2] / "data"
C = json.loads((DATA / "network_config.json").read_text())
SCENARIOS = json.loads((DATA / "scenarios.json").read_text())
B = C["buses"]
T = C["transformers"]
X = C["ties"]
L = {f"F{s}{i}": [f"{s}{i}", f"{s}{i+1}"] for s in "AB" for i in range(1, 6)}
E = L | X | T
BASE = set(E) - set(X)


def kv(i):
    return 33 if i == "G" else 0.415 if i.startswith("L") else 11


class Network:
    def __init__(self, solar=1, limited=False):
        n = self.n = pp.create_empty_network(f_hz=50)
        b = {i: pp.create_bus(n, kv(i), name=i) for i in B}
        pp.create_ext_grid(n, b["G"], vm_pu=1.02)
        for i, (name, p, *_) in B.items():
            if p:
                pp.create_load(n, b[i], p, p * 0.32, name=i)
        pp.create_sgen(n, b["A5"], C["solar"] * solar)
        length, r, x, amp = C["line"]
        for i, (a, d) in (L | X).items():
            pp.create_line_from_parameters(
                n, b[a], b[d], length * (2 if i in X else 1), r, x, 0, amp, name=i
            )
        for i, (a, d, s) in T.items():
            pp.create_transformer_from_parameters(
                n,
                b[a],
                b[d],
                3.25 if limited and i == "TB" else s,
                kv(a),
                kv(d),
                vkr_percent=0.8,
                vk_percent=6,
                pfe_kw=0,
                i0_percent=0,
                name=i,
            )

    def connected(self, on):
        g = nx.Graph()
        g.add_nodes_from(B)
        g.add_edges_from(E[i][:2] for i in on)
        if not nx.is_forest(g):
            raise ValueError("Loop blocked by radiality interlock")
        return nx.node_connected_component(g, "G")

    def solve(self, on, peak=None):
        live = self.connected(on)
        n = self.n
        for frame in [n.line, n.trafo]:
            frame["in_service"] = frame.name.isin(on)
        n.load["scaling"] = np.where(n.load.name == peak, 12.0, 1.0)
        try:
            pp.runpp(n, numba=False, init="flat")
        except pp.LoadflowNotConverged as exc:
            raise ValueError("Power flow failed to converge") from exc
        if not n.converged:
            raise ValueError("No convergence")
        nodes = []
        issues = []
        lo, hi = C["limits"]
        for (i, (name, p, priority, count, x, z)), row in zip(
            B.items(), n.res_bus.itertuples()
        ):
            v = float(row.vm_pu) if i in live else 0
            if i in live and not lo <= v <= hi:
                issues.append(i)
            nodes.append(
                dict(
                    id=i,
                    name=name,
                    x=x,
                    z=z,
                    priority=priority,
                    count=count,
                    live=i in live,
                    v=v,
                    kv=v * kv(i),
                    p=float(row.p_mw),
                    q=float(row.q_mvar),
                    demand=p * (12 if i == peak else 1),
                )
            )
        edges = []
        for trafo, frame, res in [
            (False, n.line, n.res_line),
            (True, n.trafo, n.res_trafo),
        ]:
            for i, row in zip(frame.name, res.fillna(0).itertuples()):
                a, b = E[i][:2]
                if row.loading_percent > 100:
                    issues.append(i)
                edges.append(
                    dict(
                        id=i,
                        a=a,
                        b=b,
                        name=(
                            "Transformer"
                            if trafo
                            else "Tie switch" if i in X else "Feeder"
                        ),
                        closed=i in on,
                        live=i in on and a in live,
                        loading=row.loading_percent,
                        p=row.p_hv_mw if trafo else row.p_from_mw,
                        q=row.q_hv_mvar if trafo else row.q_from_mvar,
                        amps=1000 * (row.i_hv_ka if trafo else row.i_from_ka),
                    )
                )
        return dict(
            nodes=nodes,
            edges=edges,
            issues=issues,
            loss=float((n.res_line.pl_mw.sum() + n.res_trafo.pl_mw.sum()) * 1000),
            solar=float(n.res_sgen.p_mw.sum()),
        )
