import matplotlib

matplotlib.use("Agg")
from matplotlib import pyplot as plt
from matplotlib.patches import FancyBboxPatch, Ellipse
import json, textwrap
from pathlib import Path

P = Path("docs/diagrams")
runs = json.loads(Path("docs/results/runs.json").read_text())
pair = json.loads(Path("docs/results/comparison.json").read_text())
base = runs["normal"]["Normal"]
after = runs["single"]["Restored"]
navy = "#132e4d"
teal = "#087e80"
blue = "#2670b4"
red = "#b43944"
plt.rcParams.update(
    {
        "font.family": "Arial",
        "font.size": 11,
        "text.color": navy,
        "axes.labelcolor": navy,
    }
)


def save(name):
    plt.tight_layout(pad=0.6)
    for ext in ["png", "svg"]:
        plt.savefig(P / (name + "." + ext), dpi=190, bbox_inches="tight")
    plt.close()


def diagram(name, labels, links, rows=2):
    fig, ax = plt.subplots(figsize=(10, rows * 1.58))
    cols = len(labels) // rows
    ax.set(xlim=(-0.5, cols - 0.5), ylim=(-0.5, rows - 0.5))
    ax.axis("off")

    def xy(i):
        return i % cols, rows - 1 - i // cols

    for i, label in enumerate(labels):
        x, y = xy(i)
        color = teal if i % cols == 1 else navy
        shape = (
            Ellipse((x, y), 0.9, 0.72)
            if name == "usecase" and i % cols
            else FancyBboxPatch(
                (x - 0.39, y - 0.29),
                0.78,
                0.58,
                boxstyle="round,pad=.018,rounding_size=.04",
            )
        )
        shape.set(facecolor=color, edgecolor=color)
        ax.add_patch(shape)
        ax.text(x, y, label, color="white", ha="center", va="center", fontsize=12)
    for i, j in links:
        x, y = xy(i)
        u, v = xy(j)
        ax.annotate(
            "",
            (u - 0.42 * (u - x), v - 0.33 * (v - y)),
            (x + 0.42 * (u - x), y + 0.33 * (v - y)),
            arrowprops=dict(arrowstyle="-|>", lw=2, color=blue),
        )
    save(name)


diagram(
    "architecture",
    [
        "Operator\nReact controls",
        "FastAPI\ncommand validation",
        "Simulation\nclock and interlocks",
        "3D city, charts\nand single line",
        "WebSocket\nversioned snapshot",
        "Topology search\nand AC power flow",
    ],
    [(0, 1), (1, 2), (2, 5), (5, 4), (4, 3)],
)
diagram(
    "components",
    [
        "JSON network\nand scenarios",
        "Network\npandapower tables",
        "Restoration\nNetworkX forest",
        "Pydantic\nrequest models",
        "Simulation\nstate machine",
        "Search audit\nand metrics",
    ],
    [(0, 1), (1, 2), (3, 4), (1, 4), (2, 5), (4, 5)],
)
diagram(
    "usecase",
    [
        "Student",
        "Inject event",
        "Inspect bus",
        "Operator",
        "Open breaker",
        "Verify transfer",
        "Evaluator",
        "Compare runs",
        "Export results",
    ],
    [(0, 1), (1, 2), (3, 4), (4, 5), (6, 7), (7, 8)],
    3,
)
diagram(
    "flow",
    [
        "Trip supplied zone",
        "Confirm isolation",
        "Enumerate tie sets",
        "Rank feasible plans",
        "Test AC limits",
        "Reject loops or\nlost supply",
        "Apply best or hold",
        "Log remaining loss\nof service",
        "Repair at expiry",
    ],
    [(0, 1), (1, 2), (2, 5), (5, 4), (4, 3), (3, 6), (6, 7), (7, 8)],
    3,
)


def sequence():
    fig, ax = plt.subplots(figsize=(10, 4))
    ax.set(xlim=(-0.32, 3.32), ylim=(-0.6, 6.8))
    ax.axis("off")
    for i, l in enumerate(["Operator", "React client", "FastAPI", "Grid engine"]):
        ax.text(i, 6.2, l, ha="center", weight="bold", color=teal)
        ax.plot([i, i], [-0.4, 5.95], ls="--", color="#8ca2b9")
    for k, (i, j, l) in enumerate(
        [
            (0, 1, "Select FA1"),
            (1, 2, "POST fault"),
            (2, 3, "Trip and solve"),
            (3, 2, "Disconnected set"),
            (2, 1, "Alarm snapshot"),
            (2, 3, "Verify candidates"),
            (3, 2, "Transfer state"),
            (2, 1, "Updated flows"),
        ]
    ):
        y = 5.3 - k * 0.75
        ax.annotate("", (j, y), (i, y), arrowprops=dict(color=blue, arrowstyle="-|>"))
        ax.text((i + j) / 2, y + 0.09, l, ha="center", fontsize=10)
    save("sequence")


sequence()


def schematic():
    fig, axes = plt.subplots(2, 1, figsize=(10, 6))
    for ax, r, title in zip(
        axes, [base, after], ["Normal supply", "After FA1 lockout"]
    ):
        ax.set_title(title, loc="left", weight="bold")
        ax.axis("off")
        pos = {n["id"]: (n["x"], -n["z"]) for n in r["nodes"]}
        for e in r["edges"]:
            x, y = pos[e["a"]]
            a, b = pos[e["b"]]
            c = (
                red
                if e["id"] in r["faults"]
                else (
                    blue
                    if e["closed"] and e["id"][0] == "X"
                    else teal if e["closed"] else "#8894a1"
                )
            )
            ax.plot([x, a], [y, b], "-" if e["closed"] else "--", color=c, lw=2)
            ax.text(
                (x + a) / 2,
                (y + b) / 2,
                e["id"],
                ha="center",
                va="center",
                color=c,
                bbox=dict(fc="white", ec="none", pad=1),
            )
        for key, (x, y) in pos.items():
            ax.text(
                x,
                y,
                key,
                ha="center",
                va="center",
                color="white",
                bbox=dict(fc=navy, ec="none", pad=3),
            )
        ax.margins(0.08, 0.16)
    save("schematic")


schematic()
fig, axes = plt.subplots(2, 1, figsize=(10, 5.2))
for r, color, label in [(base, navy, "Normal"), (after, teal, "Transfer")]:
    for ax, items, key, title in zip(
        axes, ["nodes", "edges"], ["v", "loading"], ["Voltage (pu)", "Loading (%)"]
    ):
        values = r[items]
        ax.plot(
            [i["id"] for i in values],
            [i[key] for i in values],
            marker="o",
            color=color,
            label=label,
        )
        ax.set_ylabel(title)
        ax.grid(alpha=0.22)
axes[0].axhline(0.95, color=red, ls="--")
axes[1].axhline(100, color=red, ls="--")
axes[0].legend(ncol=2, loc="lower left")
save("profile")
fig, axes = plt.subplots(2, 2, figsize=(10, 5.6))
for ax, title, labels, values in zip(
    axes.ravel(),
    [
        "Network losses (kW)",
        "Restored load (MW)",
        "Interruption (s)",
        "Energy not supplied (kWh)",
    ],
    [["Normal", "Transfer"], ["Single", "Limited", "Peak"], *([list(pair)] * 2)],
    [
        [base["loss"], after["loss"]],
        [
            list(runs[k].values())[-1]["metrics"]["restored"]
            for k in ["single", "limited", "peak"]
        ],
        *[[v[k] for v in pair.values()] for k in ["outage", "ens"]],
    ],
):
    bars = ax.bar(labels, values, color=[navy, teal, blue], width=0.57)
    ax.set_title(title, loc="left")
    ax.bar_label(bars, fmt="%.2f")
    ax.set_ylim(0, max(values) * 1.32)
    ax.spines[["top", "right"]].set_visible(False)
save("outcomes")
