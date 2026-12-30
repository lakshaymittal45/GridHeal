import { useState, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { motion } from "framer-motion";
import {
  Zap,
  Box,
  Network,
  ChartNoAxesCombined,
  FlaskConical,
  Info as CircleInfo,
  ArrowRight,
  Radio,
  TriangleAlert,
  Play,
  Pause,
  StepForward,
  RotateCcw,
  Maximize,
  LocateFixed,
  Layers,
  Settings2,
  X,
  Activity,
  Clock3,
  ChevronUp,
  ChevronDown,
  ShieldCheck,
  Orbit,
  Sun,
  Users,
  Unplug,
} from "lucide-react";
import { connect, useGrid, set, command } from "./store";
import { colors, fmt, status } from "./status";
import { Topology, Analytics, Lab, Info } from "./Pages";
import "@fontsource-variable/inter";
import "./style.css";
const City = lazy(() => import("./City"));
const pages = {
  Simulator: Box,
  Topology: Network,
  Analytics: ChartNoAxesCombined,
  Scenarios: FlaskConical,
  Project: CircleInfo,
};
const kinds = [
  "Feeder outage",
  "Transformer outage",
  "Single line to ground",
  "Line to line",
  "Double line to ground",
  "Three phase",
  "Overload",
];
const home = { name: "ISO" };
function Header({ page, go, online }) {
  return (
    <header>
      <button className="logo" onClick={() => go("Home")}>
        <span>
          <Zap fill="currentColor" />
        </span>
        Grid<b>Heal</b>
      </button>
      <nav>
        {Object.entries(pages).map(([k, Icon]) => (
          <button
            key={k}
            className={page === k ? "active" : ""}
            onClick={() => go(k)}
          >
            <Icon />
            {k}
          </button>
        ))}
      </nav>
      <small className={online ? "good" : "bad"}>
        <i />
        {online ? "System online" : "Connecting"}
      </small>
    </header>
  );
}
function Landing({ go, g }) {
  return (
    <main className="landing">
      <div className="hero">
        <motion.div
          className="copy"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <small>
            <Radio /> INTERACTIVE DIGITAL TWIN
          </small>
          <h1>
            Self-healing
            <br />
            <em>smart grid</em>
          </h1>
          <p>
            Explore a live 3D distribution network. Trigger faults, isolate
            damaged sections and watch power return through alternative routes.
          </p>
          <button className="primary" onClick={() => go("Simulator")}>
            Launch simulator <ArrowRight />
          </button>
          <button className="secondary" onClick={() => go("Scenarios")}>
            <FlaskConical /> Scenario lab
          </button>
        </motion.div>
        <div className="preview">
          <City
            g={g}
            view={home}
            preview
            labels={false}
            pick={(id) => id && go("Simulator", id)}
          />
          <small>
            <i /> LIVE MODEL　/　15 BUSES　·　2 FEEDERS
          </small>
        </div>
      </div>
      <div className="features">
        {[
          [TriangleAlert, "Fault detection", "Inject events and track alarms."],
          [ShieldCheck, "Automatic isolation", "Lock out damaged branches."],
          [Network, "Service restoration", "Verify alternate supply paths."],
        ].map(([Icon, t, p]) => (
          <div key={t}>
            <Icon />
            <div>
              <b>{t}</b>
              <p>{p}</p>
            </div>
          </div>
        ))}
      </div>
      <footer>
        Punjab Engineering College, Chandigarh{" "}
        <span>EEE1009　/　Smart Grid Technologies</span>
      </footer>
    </main>
  );
}
function Stats({ g }) {
  const m = g.metrics;
  return (
    <div className="stats">
      {[
        [Activity, "Grid state", g.stage],
        [Zap, "Served load", fmt(m.served) + " MW"],
        [
          Users,
          "Customers online",
          m.customers - m.offline + " / " + m.customers,
        ],
        [Sun, "Solar output", fmt(g.solar) + " MW"],
        [Unplug, "Power losses", fmt(g.loss) + " kW"],
        [Clock3, "Simulation", g.time + " s"],
      ].map(([Icon, k, v]) => (
        <div key={k}>
          <Icon />
          <div>
            {k}
            <strong
              style={
                k === "Grid state"
                  ? {
                      color:
                        m.offline || g.issues.length ? "#ff996d" : "#47e6ae",
                    }
                  : {}
              }
            >
              {v}
            </strong>
          </div>
        </div>
      ))}
    </div>
  );
}
function Controls({
  g,
  options,
  change,
  kind,
  choose,
  target,
  setTarget,
  busy,
}) {
  const eligible = g.edges.filter(
    (e) =>
      e.name === (kind === kinds[1] ? "Transformer" : "Feeder") &&
      (kind !== "Overload" || !["FB1", "FB2", "FA4"].includes(e.id)),
  );
  const actual = eligible.some((e) => e.id === target)
    ? target
    : eligible[0].id;
  return (
    <aside className="controls">
      <h3>
        <Settings2 /> Simulation controls
      </h3>
      <div className="segment">
        {["Auto", "Manual", "Compare"].map((v) => (
          <button
            key={v}
            className={options.mode === v ? "active" : ""}
            onClick={() => change({ mode: v })}
          >
            {v}
          </button>
        ))}
      </div>
      <label>
        Fault type
        <select value={kind} onChange={(e) => choose(e.target.value)}>
          {kinds.map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </label>
      <label>
        Fault location
        <select value={actual} onChange={(e) => setTarget(e.target.value)}>
          {eligible.map((e) => (
            <option key={e.id} value={e.id}>
              {e.id}　·　{e.a} → {e.b}
            </option>
          ))}
        </select>
      </label>
      <div className="flex gap-2">
        {[
          ["duration", "Duration (s)", 7200],
          ["delay", "Delay (s)", 60],
        ].map(([k, t, max]) => (
          <label key={k}>
            {t}
            <input
              type="number"
              min={k === "delay" ? 0 : 1}
              max={max}
              value={options[k]}
              onChange={(e) => change({ [k]: +e.target.value })}
            />
          </label>
        ))}
      </div>
      {options.mode === "Compare" && (
        <label>
          Assumed manual delay (s)
          <input
            type="number"
            value={options.manual}
            onChange={(e) => change({ manual: +e.target.value })}
          />
        </label>
      )}
      <p>
        {kind === "Overload"
          ? "12× downstream demand stress test."
          : "Simplified trip event. No fault current calculation."}{" "}
        Settings apply to a new run.
      </p>
      <button
        className="danger"
        disabled={busy}
        onClick={() =>
          command("faults/inject", { ...options, kind, target: actual })
        }
      >
        <TriangleAlert /> {busy ? "Calculating…" : "Inject fault"}
      </button>
      {g.faults.length > 0 && (
        <button className="wide" onClick={() => command("faults/clear")}>
          Clear & repair
        </button>
      )}
      <hr />
      <small>PLAYBACK　·　{g.mode}</small>
      <div className="flex gap-1 mt-3">
        <button
          title={g.running ? "Pause" : "Start / resume"}
          className="primary"
          onClick={() =>
            command(
              "simulation/" + (g.running ? "pause" : "start"),
              g.running ? undefined : { speed: options.speed },
            )
          }
        >
          {g.running ? <Pause /> : <Play />}
        </button>
        <button
          title="Advance one second"
          onClick={() => command("simulation/step")}
        >
          <StepForward />
        </button>
        <button
          title="Reset network"
          onClick={() => command("simulation/reset")}
        >
          <RotateCcw />
        </button>
        <select
          aria-label="Simulation speed"
          value={options.speed}
          onChange={(e) => {
            const speed = +e.target.value;
            change({ speed });
            if (g.running) command("simulation/start", { speed });
          }}
        >
          {[1, 2, 4, 8].map((v) => (
            <option key={v} value={v}>
              {v}×
            </option>
          ))}
        </select>
      </div>
      {g.mode === "Manual" && (
        <button className="wide" onClick={() => command("healing/execute")}>
          Evaluate & heal
        </button>
      )}
    </aside>
  );
}
function Inspector({ g, item, close, focus }) {
  const state = status(item, g),
    branch = !!item.a;
  const fields = branch
    ? {
        Connected: item.a + " → " + item.b,
        Breaker: item.closed ? "Closed" : "Open",
        "From voltage": fmt(g.nodes.find((n) => n.id === item.a).kv, 3) + " kV",
        Current: fmt(item.amps) + " A",
        Loading: fmt(item.loading) + "%",
      }
    : {
        "Bus voltage": fmt(item.kv, 3) + " kV",
        "Per unit": fmt(item.v, 4),
        Customers: item.count,
        Priority: item.priority || "—",
        Branches: g.edges
          .filter((e) => [e.a, e.b].includes(item.id))
          .map((e) => e.id)
          .join(" · "),
      };
  return (
    <aside className="inspector">
      <h3>
        {item.id} · {item.name}
        <button onClick={close}>
          <X />
        </button>
      </h3>
      <small style={{ color: colors[state] }}>
        <i />
        {state}
      </small>
      {Object.entries({
        ...fields,
        "Active power": fmt(item.p, 3) + " MW",
        Reactive: fmt(item.q, 3) + " MVAr",
        "Fault lockout": g.faults.includes(item.id) ? "Yes" : "No",
      }).map(([k, v]) => (
        <div className="row" key={k}>
          {k}
          <b>{v}</b>
        </div>
      ))}
      <button className="wide" onClick={focus}>
        <LocateFixed /> Focus in 3D
      </button>
      {branch && (
        <button
          className="wide"
          onClick={() =>
            command("switches/" + item.id + "/operate", {
              closed: !item.closed,
            })
          }
        >
          {item.closed ? "Open" : "Close"} breaker
        </button>
      )}
      {!branch && (
        <p>
          Bus powers use the load convention. Negative values indicate net
          injection.
        </p>
      )}
    </aside>
  );
}
function App() {
  const { g: live, history, replay, error, online, busy } = useGrid();
  const g = replay || live;
  const [page, pageSet] = useState("Home"),
    [selected, select] = useState(null),
    [view, setView] = useState(home),
    [labels, toggle] = useState(true),
    [quality, qualitySet] = useState(true),
    [charts, expand] = useState(false);
  const [options, update] = useState({
      mode: "Auto",
      duration: 600,
      delay: 0,
      speed: 1,
      manual: 120,
    }),
    [kind, choose] = useState(kinds[0]),
    [target, setTarget] = useState("FA1");
  function pick(id) {
    select(id);
    const e = g.edges.find((e) => e.id === id);
    if (e && e.name !== "Tie switch") {
      setTarget(id);
      choose(
        e.name === "Transformer"
          ? kinds[1]
          : kind === kinds[1]
            ? kinds[0]
            : kind,
      );
    }
  }
  function go(p, id = null) {
    pageSet(p);
    pick(id);
    setView({ ...home });
    set({ replay: null });
  }
  if (!g)
    return (
      <div className="loading">
        <Zap /> GridHeal · Connecting to simulation server…
      </div>
    );
  const item = [...g.nodes, ...g.edges].find((n) => n.id === selected);
  const sim = page === "Simulator";
  return (
    <>
      <Header {...{ page, go, online }} />
      {error && (
        <button className="toast" onClick={() => set({ error: "" })}>
          {error}
          <X />
        </button>
      )}
      <Suspense fallback={<div className="loading">Preparing 3D network…</div>}>
        {page === "Home" ? (
          <Landing {...{ g, go }} />
        ) : sim || page === "Topology" ? (
          <main className="desk">
            <Stats g={g} />
            <div className="workspace">
              <Controls
                {...{ g, options, kind, choose, target, setTarget, busy }}
                change={(v) => update({ ...options, ...v })}
              />
              <div className="viewport">
                {sim ? (
                  <City {...{ g, pick, selected, view, labels, quality }} />
                ) : (
                  <Topology {...{ g, pick }} />
                )}
                <div className="toolbar">
                  {sim && (
                    <>
                      <button
                        onClick={() => setView({ ...home })}
                        title="Reset camera"
                      >
                        <RotateCcw />
                      </button>
                      <select
                        value={view.name === "Focus" ? "ISO" : view.name}
                        aria-label="Camera"
                        onChange={(e) => setView({ name: e.target.value })}
                      >
                        <option value="ISO">Overview</option>
                        <option value="Axon">Isometric</option>
                        <option value="Top">Top down</option>
                        <option value="Street">Perspective</option>
                      </select>
                      <button
                        title="Toggle labels"
                        className={labels ? "active" : ""}
                        onClick={() => toggle(!labels)}
                      >
                        <Layers />
                      </button>
                      <button
                        title="Toggle rendering quality"
                        onClick={() => qualitySet(!quality)}
                      >
                        <Orbit />
                        {quality ? "High" : "Eco"}
                      </button>
                    </>
                  )}
                  <button
                    title="Fullscreen"
                    onClick={() =>
                      document.fullscreenElement
                        ? document.exitFullscreen()
                        : document
                            .querySelector(".viewport")
                            .requestFullscreen()
                    }
                  >
                    <Maximize />
                  </button>
                </div>
                {(g.faults.length > 0 || replay) && (
                  <div className="alarm">
                    {replay ? "Replay · " : ""}
                    {g.stage}　{g.faults.join(" + ")}　·　{g.metrics.offline}{" "}
                    offline{" "}
                    {replay && (
                      <button onClick={() => set({ replay: null })}>
                        Live
                      </button>
                    )}
                  </div>
                )}
                {item && (
                  <Inspector
                    {...{ g, item }}
                    close={() => select(null)}
                    focus={() => {
                      pageSet("Simulator");
                      setView({ name: "Focus", id: item.id });
                    }}
                  />
                )}
                <div className="legend">
                  {Object.entries(colors).map(([k, c]) => (
                    <span key={k}>
                      <i style={{ background: c }} />
                      {k}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="events">
              <div className="flex items-center justify-between">
                <h3>
                  <Activity /> Event timeline
                </h3>
                <button onClick={() => expand(!charts)}>
                  <ChartNoAxesCombined />{" "}
                  {g.comparison ? "Compare results" : "Live charts"}
                  {charts ? <ChevronDown /> : <ChevronUp />}
                </button>
              </div>
              {charts && <Analytics g={g} compact />}
              <div className="track">
                {[...live.events].reverse().map((e, i) => (
                  <button
                    key={i}
                    onClick={() =>
                      set({
                        replay:
                          history.find(
                            (s) => s.events.length === live.events.length - i,
                          ) || null,
                      })
                    }
                  >
                    <small>
                      T+{e.time}s　{e.stage}
                    </small>
                    {e.message}
                  </button>
                ))}
              </div>
            </div>
          </main>
        ) : (
          <main className="page">
            {page === "Analytics" ? (
              <Analytics g={g} />
            ) : page === "Project" ? (
              <Info />
            ) : (
              <Lab {...{ go, options }} />
            )}
          </main>
        )}
      </Suspense>
    </>
  );
}
connect();
createRoot(document.getElementById("root")).render(<App />);
