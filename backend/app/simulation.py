from time import perf_counter
from .network import Network, BASE, E, B, T, L, SCENARIOS
from .restoration import search


def count(ids):
    return sum(B[i][3] for i in ids)


def percent(a, b):
    return round(100 * a / b, 8) if b else None


class Simulation:
    def __init__(
        self,
        scenario="normal",
        targets=None,
        kind="Feeder outage",
        mode="Auto",
        duration=600,
        delay=0,
        manual=120,
        speed=1,
    ):
        if scenario not in SCENARIOS:
            raise ValueError("Unknown scenario")
        self.scenario = scenario
        if targets is None:
            targets = {
                "normal": [],
                "solar": [],
                "multiple": ["FA1", "FB1"],
                "transformer": ["TA"],
            }.get(scenario, ["FA1"])
            kind = {"transformer": "Transformer outage", "peak": "Overload"}.get(
                scenario, "Feeder outage"
            )
        if any(
            i not in BASE or (i in T) != (kind == "Transformer outage") for i in targets
        ):
            raise ValueError("Choose compatible equipment")
        self.net = Network(0.2 if scenario == "solar" else 1, scenario == "limited")
        self.on = BASE.copy()
        self.r = self.net.solve(self.on)
        self.before = self.r["loss"]
        self.delay = delay + (10 if scenario == "delay" else 0)
        self.t = self.ops = self.ms = self.ens = self.customer_seconds = (
            self.interruptions
        ) = self.outage = 0
        self.mode, self.duration, self.manual, self.speed = (
            mode,
            duration,
            manual,
            speed,
        )
        self.events = []
        self.audit = []
        self.plan = None
        self.affected = set()
        self.fault = set(targets)
        self.peak = None
        self.stage = "Normal"
        self.running = bool(targets)
        self.log("Power flow converged · " + SCENARIOS[scenario])
        if targets:
            if kind == "Overload":
                target = targets[0]
                self.peak = E[target][1]
                if not B[self.peak][1]:
                    raise ValueError("Select a feeder ending at a consumer")
                self.r = self.net.solve(self.on, self.peak)
                if target not in self.r["issues"]:
                    raise ValueError("No overload at this location")
            else:
                self.apply(self.on - self.fault)
            self.stage = "Detected"
            self.log(
                kind
                + " · supplied zone "
                + ", ".join(targets)
                + (
                    " · limit alarms " + ", ".join(self.r["issues"])
                    if self.r["issues"]
                    else ""
                )
            )

    def log(self, text):
        self.events.append(dict(time=self.t, stage=self.stage, message=text))

    def apply(self, on, r=None, check=False):
        if self.fault & on:
            raise ValueError("Fault lockout active")
        r = r or self.net.solve(on, self.peak)
        if check and r["issues"]:
            raise ValueError("Operating limits exceeded at " + ", ".join(r["issues"]))
        lost = self.net.connected(self.on) - self.net.connected(on)
        self.interruptions += count(lost)
        self.affected |= lost
        self.ops += len(self.on ^ on)
        self.on, self.r = on, r

    def operate(self, i, closed):
        if i not in E:
            raise ValueError("Unknown switch")
        if self.stage in ("Detected", "Searching", "Switching") or (
            self.stage == "Isolated" and self.mode != "Manual"
        ):
            raise ValueError("Wait for protection sequence")
        self.apply(self.on | {i} if closed else self.on - {i}, check=True)
        self.stage = "Manual"
        self.log(i + (" closed" if closed else " opened"))

    def heal(self):
        if self.stage == "Detected":
            raise ValueError("Wait for isolation")
        start = perf_counter()
        self.plan, self.audit = search(self.net, self.on, self.fault, self.peak)
        self.ms = (perf_counter() - start) * 1000
        self.stage = "Switching" if self.plan else "No transfer"
        self.log(
            f"{len(self.audit)} AC trials · "
            + (
                "verified " + ", ".join(sorted(self.plan[1] ^ self.on))
                if self.plan
                else "no feasible gain"
            )
        )

    def clear(self):
        verified = self.net.solve(BASE)
        if verified["issues"]:
            raise ValueError("Repair would exceed operating limits")
        self.fault.clear()
        self.peak = self.plan = None
        self.apply(BASE.copy(), verified, check=True)
        self.stage = "Repaired"
        self.running = False
        self.log("Repair complete · normal switch positions")

    def step(self):
        self.t += 1
        off = {n["id"] for n in self.r["nodes"] if not n["live"]}
        self.ens += sum(n["demand"] for n in self.r["nodes"] if not n["live"]) / 3.6
        self.customer_seconds += count(off)
        self.outage += int(bool(count(off)))
        if self.fault and self.t >= self.duration:
            return self.clear()
        if self.stage == "Detected" and self.t >= 2 + self.delay:
            if self.peak:
                self.apply(self.on - self.fault)
            self.stage = "Isolated"
            self.log(
                f"Lockout confirmed · {count(self.affected)} customers interrupted"
            )
        elif self.stage == "Isolated" and self.mode != "Manual":
            self.stage = "Searching"
            self.log("Screening tie paths and sectionalizers")
        elif self.stage == "Searching":
            self.heal()
        elif self.stage == "Switching":
            _, on, r = self.plan
            self.apply(on, r, True)
            self.plan = None
            self.stage = (
                "Partial" if count(set(B) - self.net.connected(on)) else "Restored"
            )
            self.log("Transfer complete · " + ", ".join(sorted(on - BASE)))

    def snapshot(self):
        nodes = self.r["nodes"]
        off = {n["id"] for n in nodes if not n["live"]}

        def load(ids):
            return sum(n["demand"] for n in nodes if n["id"] in ids)

        recovered = self.affected - off
        crit = {i for i in self.affected if B[i][2] >= 4}
        demand = sum(n["demand"] for n in nodes)
        unserved = sum(n["demand"] for n in nodes if not n["live"])
        m = dict(
            demand=demand,
            served=demand - unserved,
            unserved=unserved,
            restored=load(recovered),
            affected=count(self.affected),
            reconnected=count(recovered),
            customers=count(B),
            offline=count(off),
            operations=self.ops,
            minimum=min(n["v"] for n in nodes if n["live"]),
            maximum=max(e["loading"] for e in self.r["edges"] if e["id"] not in T),
            before=self.before,
            percent=percent(load(recovered), load(self.affected)),
            critical=percent(load(crit - off), load(crit)),
            ens=self.ens,
            saidi=self.customer_seconds / count(B) / 60,
            saifi=self.interruptions / count(B),
            outage=self.outage,
            compute=self.ms,
        )
        return dict(
            **self.r,
            scenario=self.scenario,
            metrics=m,
            time=self.t,
            running=self.running,
            speed=self.speed,
            mode=self.mode,
            events=list(self.events),
            faults=sorted(self.fault),
            stage=self.stage,
            audit=self.audit,
            pending=sorted(self.plan[1] ^ self.on) if self.plan else [],
            duration=self.duration,
            delay=self.delay,
            manual=self.manual,
        )
