import {
  BarChart,
  Bar,
  LineChart,
  Line,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { ArrowUpRight, Download } from "lucide-react";
import { base, command, useGrid } from "./store";
import { status, colors, fmt } from "./status";
export function Topology({ g, pick }) {
  function p(id) {
    const n = g.nodes.find((n) => n.id === id);
    return [90 + 16 * n.x + 400, 225 + 14 * n.z];
  }
  return (
    <svg viewBox="0 0 980 465" className="diagram">
      {g.edges.map((e) => {
        const [x, y] = p(e.a),
          [a, b] = p(e.b),
          c = colors[status(e, g)];
        return (
          <g key={e.id} onClick={() => pick(e.id)} stroke={c}>
            <path
              d={"M" + x + " " + y + "L" + a + " " + b}
              strokeWidth="3"
              strokeDasharray={e.closed ? "" : "6 6"}
            />
            <g transform={"translate(" + (x + a) / 2 + "," + (y + b) / 2 + ")"}>
              {e.name === "Transformer" ? (
                [-6, 6].map((i) => (
                  <circle key={i} cy={i} r="9" fill="none" strokeWidth="2" />
                ))
              ) : (
                <rect
                  x="-6"
                  y="-6"
                  width="12"
                  height="12"
                  fill={e.closed ? c : "#07101c"}
                />
              )}
              <text
                textAnchor={a === x ? "start" : "middle"}
                x={a === x ? 12 : 0}
                y={a === x ? -13 : -19}
                stroke="none"
                fill={c}
              >
                {e.id} {fmt(e.loading, 0)}%
              </text>
            </g>
          </g>
        );
      })}
      {g.nodes.map((n) => {
        const [x, y] = p(n.id);
        return (
          <g
            key={n.id}
            transform={"translate(" + x + "," + y + ")"}
            onClick={() => pick(n.id)}
          >
            <rect
              x="-23"
              y="-19"
              width="46"
              height="38"
              rx="5"
              fill="#132134"
              stroke={colors[status(n, g)]}
            />
            <text textAnchor="middle" y="-2" fill="white">
              {n.id}
            </text>
            <text textAnchor="middle" y="13" fill="#94c5e5">
              {fmt(n.v, 3)}
            </text>
          </g>
        );
      })}
      <text x="35" y="448" fill="#abbfd3">
        Bus voltage (pu) · Branch loading (%) · Dashed = open · Double circle =
        transformer
      </text>
    </svg>
  );
}
function Chart({ title, data, k, line = false }) {
  const Wrapper = line ? LineChart : BarChart;
  return (
    <section>
      <h3>{title}</h3>
      <ResponsiveContainer height={205} width="100%">
        <Wrapper data={data}>
          <CartesianGrid stroke="#27384a" vertical={false} />
          <XAxis dataKey="id" stroke="#99afc6" fontSize={11} />
          <YAxis
            domain={line ? ["auto", "auto"] : [0, "auto"]}
            width={46}
            stroke="#99afc6"
            fontSize={11}
          />
          <Tooltip
            contentStyle={{ background: "#101e30", border: "none" }}
            cursor={{ fill: "#243449" }}
          />
          {line ? (
            <Line dataKey={k} stroke="#47d6ff" strokeWidth={2} />
          ) : (
            <Bar dataKey={k} fill="#39d9b4" radius={[4, 4, 0, 0]} />
          )}
        </Wrapper>
      </ResponsiveContainer>
    </section>
  );
}
export function Analytics({ g, compact }) {
  const m = g.metrics;
  return (
    <>
      {!compact && (
        <>
          <h1>Grid analytics</h1>
          <div className="flex gap-2 flex-wrap mb-5">
            {["events", "nodes", "results", "summary"].map((v, i) => (
              <a key={v} href={base + "/api/reports/export?format=" + v}>
                <Download />
                {["Events CSV", "Buses CSV", "Results JSON", "Summary TXT"][i]}
              </a>
            ))}
          </div>
        </>
      )}
      {g.comparison && (
        <section>
          <h3>Comparison through repair · {g.duration} s</h3>
          <p>
            Assumed operator dispatch at {g.manual} s or after isolation,
            whichever comes later. Same feasible plan and repair time.
          </p>
          {Object.entries(g.comparison).map(([key, v]) => (
            <div className="row" key={key}>
              <b>{key}</b>
              {v.outage} s interrupted · {fmt(v.ens, 3)} kWh unserved
            </div>
          ))}
        </section>
      )}
      <div className="cards">
        <Chart title="Bus voltage · pu" data={g.nodes} k="v" line />
        <Chart title="Equipment loading · %" data={g.edges} k="loading" />
        {!compact && (
          <>
            <Chart
              title="Active power · MW"
              data={[
                { id: "Demand", p: m.demand },
                { id: "Served", p: m.served },
                { id: "PV", p: g.solar },
                { id: "Restored", p: m.restored },
                { id: "Unserved", p: m.unserved },
              ]}
              k="p"
            />
            <Chart title="Net bus reactive power · MVAr" data={g.nodes} k="q" />
            <section>
              <h3>Service restoration</h3>
              {Object.entries({
                "Customers affected": m.affected,
                Reconnected: m.reconnected,
                "Load restored (%)": fmt(m.percent),
                "Critical load restored (%)": fmt(m.critical),
                "Seconds with interruptions": m.outage,
                "Energy not supplied (kWh)": fmt(m.ens, 4),
                "Switching operations": m.operations,
                "Search time (ms)": fmt(m.compute),
                "Losses before / now (kW)": fmt(m.before) + " / " + fmt(g.loss),
                "Highest line load (%)": fmt(m.maximum),
                "Minimum voltage (pu)": fmt(m.minimum, 4),
                "Limit violations": g.issues.join(", ") || "None",
                "Offline buses":
                  g.nodes
                    .filter((n) => !n.live)
                    .map((n) => n.id)
                    .join(", ") || "None",
                "Run SAIFI": fmt(m.saifi, 4),
                "Run SAIDI (min)": fmt(m.saidi, 4),
              }).map(([k, v]) => (
                <div className="row" key={k}>
                  {k}
                  <b>{v}</b>
                </div>
              ))}
              <p>
                Illustrative indices for this run only. A dash means no
                applicable interruption.
              </p>
            </section>
            <section>
              <h3>Restoration trials</h3>
              {!g.audit.length && <p>No transfer evaluated yet.</p>}
              {g.audit.map((a, i) => (
                <div key={i} className="row">
                  Close {a.close.join(" + ")}{" "}
                  {a.open.length ? " · Open " + a.open : ""}
                  <span style={{ color: a.reject ? "#ffa687" : "#54eaae" }}>
                    {a.reject
                      ? "Rejected · " + a.reject
                      : fmt(a.loss) + " kW loss"}
                  </span>
                </div>
              ))}
            </section>
          </>
        )}
      </div>
    </>
  );
}
export function Lab({ go, options }) {
  const scenarios = useGrid((s) => s.scenarios);
  return (
    <>
      <h1>Scenario laboratory</h1>
      <p>
        Each run starts from the base topology using {options.mode} mode. Adjust
        timing in the simulator.
      </p>
      <div className="cards">
        {Object.entries(scenarios).map(([s, title], i) => (
          <section key={s}>
            <small>CASE 0{i + 1}</small>
            <h3>{title}</h3>
            <p>
              {
                [
                  "Verify the reference AC solution.",
                  "Trip FA1 upstream of the hospital.",
                  "Lose the north supply transformer TA.",
                  "Trip both feeder heads and test for available supply.",
                  "Raise hospital demand to 12× for a thermal stress test.",
                  "Reduce the PV injection to 20% of baseline.",
                  "Limit TB to 3.25 MVA and prioritize critical service.",
                  "Add 10 seconds to lockout confirmation.",
                ][i]
              }
            </p>
            <button
              onClick={() => {
                command("scenarios/run", { ...options, scenario: s });
                go("Simulator");
              }}
            >
              Run scenario <ArrowUpRight />
            </button>
          </section>
        ))}
      </div>
    </>
  );
}
export function Info() {
  return (
    <>
      <h1>About GridHeal</h1>
      <p>
        Punjab Engineering College, Chandigarh · Electrical Engineering · Smart
        Grid Technologies · EEE1009
      </p>
      <section>
        <h3>Why self-healing?</h3>
        <p>
          A damaged feeder can interrupt healthy districts. Fault location,
          isolation and service restoration (FLISR) identifies which sections
          can safely receive power from another feeder.
        </p>
        <h3>How the twin works</h3>
        <p>
          React and Three.js display authoritative FastAPI snapshots over
          WebSockets. NetworkX checks radiality and source connectivity.
          pandapower solves balanced AC power flow for each eligible transfer.
          Voltage must stay within 0.95–1.05 pu and loading within ratings. The
          controller ranks critical facilities first, then customer coverage,
          weighted demand, switching effort and loss.
        </p>
        <h3>Study assumptions</h3>
        <p>
          All districts and customer counts are synthetic. A supplied event
          identifies the fault zone. Phase faults represent identical protection
          trips without short-circuit currents. Battery demand is fixed. No
          intentional islanding, field devices or industrial protocols are
          connected. Moving markers illustrate active power direction.
        </p>
        <h3>Reading</h3>
        <p>
          Thurner et al., pandapower (2018) · Baran and Wu, Network
          reconfiguration (1989) · U.S. DOE, Fault Location, Isolation, and
          Service Restoration (2014).
        </p>
        <a href="/GridHeal_Project_Report.pdf" download>
          <Download /> Project report
        </a>
      </section>
    </>
  );
}
