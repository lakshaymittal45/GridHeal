from pptx import Presentation
from pptx.util import Inches as I, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from PIL import Image
from pathlib import Path
import json

r = Presentation()
r.slide_width = I(13.333)
r.slide_height = I(7.5)
sky = "55DDF8"
white = "F2F7FC"
muted = "ABC4D8"
green = "58E5B5"


def rect(x, y, w, h, c):
    s = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, I(x), I(y), I(w), I(h))
    s.fill.solid()
    s.fill.fore_color.rgb = RGBColor.from_string(c)
    s.line.fill.background()


def text(x, y, w, h, t, sz, c=white, bold=False):
    s = slide.shapes.add_textbox(I(x), I(y), I(w), I(h))
    f = s.text_frame
    f.word_wrap = True
    f.auto_size = None
    f.margin_left = f.margin_right = f.margin_top = f.margin_bottom = 0
    p = f.paragraphs[0]
    p.text = t
    p.font.size = Pt(sz)
    p.font.name = "Aptos"
    p.font.bold = bold
    p.font.color.rgb = RGBColor.from_string(c)


def image(file):
    path = "docs/" + file + ".png"
    w, h = Image.open(path).size
    scale = min(7.55 / w, 4.88 / h)
    slide.shapes.add_picture(
        path, I(8.99 - w * scale / 2), I(4.05 - h * scale / 2), width=I(w * scale)
    )


def page(topic, title):
    global slide
    slide = r.slides.add_slide(r.slide_layouts[6])
    rect(0, 0, 13.333, 7.5, "081523")
    rect(0.58, 0.44, 0.36, 0.05, sky)
    text(1.08, 0.34, 11, 0.35, "GRIDHEAL     /     " + topic.upper(), 13, sky, True)
    text(0.58, 0.81, 12.3, 0.73, title, 32, white, True)
    rect(0.58, 6.88, 12.1, 0.012, "284358")
    text(
        0.58,
        7.03,
        11,
        0.31,
        "EEE1009     •     SMART GRID TECHNOLOGIES                                    PUNJAB ENGINEERING COLLEGE, CHANDIGARH",
        10,
        muted,
    )
    text(12.28, 7, 1, 0.34, "%02d" % len(r.slides), 13, sky, True)


def visual(topic, title, file, items):
    page(topic, title)
    image(file)
    for j, (key, desc) in enumerate(items):
        y = 1.97 + j * 1.49
        text(0.6, y, 4.45, 0.42, key, 19, green, True)
        text(0.6, y + 0.44, 4.4, 1, desc, 15, muted)


def columns(topic, title, items, foot):
    page(topic, title)
    for i, (a, b) in enumerate(items):
        x = 0.62 + i * 4.1
        rect(x, 2, 3.86, 3.42, "11263B")
        rect(x, 2, 3.86, 0.043, sky)
        text(x + 0.24, 2.31, 2, 0.46, "0" + str(i + 1), 16, sky, True)
        text(x + 0.24, 2.97, 3.44, 0.55, a, 21, white, True)
        text(x + 0.24, 3.69, 3.32, 1.65, b, 16, muted)
    text(0.65, 5.93, 12, 0.7, foot, 18, green, True)


visual(
    "Electrical engineering",
    "GridHeal",
    "screenshots/normal",
    [
        (
            "Interactive 3D simulator",
            "A classroom digital twin for self-healing distribution networks.",
        ),
        (
            "Study question",
            "Can healthy districts regain supply before a damaged feeder is repaired?",
        ),
        ("Presented by", "[Student name]    /    [Student ID]"),
    ],
)
visual(
    "Problem",
    "One open branch interrupts 389 customers",
    "screenshots/fault",
    [
        ("FA1 trips", "Protection disconnects the north feeder downstream of A1."),
        (
            "2.68 MW interrupted",
            "The hospital, university and residential loads share the lost route.",
        ),
        (
            "The constraint",
            "The damaged branch must remain open throughout the transfer.",
        ),
    ],
)
columns(
    "Motivation",
    "Why automate restoration?",
    [
        ("Time", "Every second without supply adds energy not supplied."),
        (
            "Priority",
            "One hospital can matter more than hundreds of ordinary accounts.",
        ),
        (
            "Capacity",
            "An available route can still overload a line or violate voltage limits.",
        ),
    ],
    "The experiment separates service restoration from physical repair.",
)
columns(
    "Objectives",
    "Three questions guide the demonstration",
    [
        ("Where?", "Trace a supplied fault zone to disconnected customer groups."),
        (
            "Which route?",
            "Compare radial tie configurations using balanced AC solutions.",
        ),
        (
            "How much?",
            "Quantify recovered load, voltage, losses and interruption time.",
        ),
    ],
    "An unsuccessful transfer is a valid outcome when no feasible route exists.",
)
visual(
    "Fundamentals",
    "Two radial feeders share a utility source",
    "diagrams/schematic",
    [
        ("15 buses", "33 kV utility, two 11 kV feeders and two 415 V load groups."),
        ("Two open ties", "X1 and X2 permit transfers after isolation."),
        (
            "Operating limits",
            "Live buses within 0.95–1.05 pu. Equipment loading at most 100%.",
        ),
    ],
)
visual(
    "Proposed system",
    "Follow one event through the digital twin",
    "screenshots/inspector",
    [
        ("Select", "Inspect a building, transformer, feeder or breaker."),
        ("Disturb", "Apply a trip, change PV output or stress a consumer load."),
        ("Verify", "Follow the stage log and inspect rejected switching trials."),
    ],
)
visual(
    "System architecture",
    "A single server owns the electrical state",
    "diagrams/architecture",
    [
        ("Commands", "Validated HTTP requests control the simulation."),
        ("Calculation", "Connectivity and AC power flow determine the accepted state."),
        ("Updates", "WebSocket snapshots synchronize the views."),
    ],
)
visual(
    "3D digital twin",
    "Read the city as an electrical network",
    "screenshots/restored",
    [
        ("Green and cyan", "Normal branches and active alternate supply."),
        ("Red and grey", "Locked equipment and disconnected sections."),
        (
            "Power direction",
            "Animated markers follow the sign of calculated sending-end power.",
        ),
    ],
)
visual(
    "FLISR",
    "Verify the transfer before switching",
    "diagrams/flow",
    [
        (
            "Locate and isolate",
            "The event identifies its zone. The model confirms lockout.",
        ),
        (
            "Screen and solve",
            "Reject loops and preserve existing service before AC checks.",
        ),
        (
            "Rank and apply",
            "Critical sites come first. Customer count, effort and losses break ties.",
        ),
    ],
)
columns(
    "Implementation",
    "From the solver to the operator",
    [
        (
            "Electrical",
            "pandapower computes AC flows. NetworkX evaluates the forest and source component.",
        ),
        (
            "Service",
            "FastAPI and Pydantic process commands. Pandas exports the evidence.",
        ),
        (
            "Browser",
            "React, Zustand and Three.js connect city selection to Recharts and the event history.",
        ),
    ],
    "Verification included 11 backend tests, four frontend tests and a live Chrome run.",
)
columns(
    "Scenario laboratory",
    "Eight cases test three operating conditions",
    [
        ("Reference", "Baseline operation and reduced photovoltaic generation."),
        (
            "Trips",
            "A single feeder, a failed transformer and simultaneous feeder outages.",
        ),
        (
            "Constraints",
            "Peak demand, limited backup capacity and communication delay.",
        ),
    ],
    "The limited case restores the 0.54 MW hospital. Two feeder trips leave no supply route.",
)
visual(
    "Electrical results",
    "The transfer raises loading and losses",
    "diagrams/profile",
    [
        ("389 of 389 restored", "X1 reconnects all 2.68 MW lost after the FA1 trip."),
        ("0.9604 pu minimum", "The maximum line loading reaches 82.54%."),
        (
            "79.18 kW losses",
            "The normal network dissipates 42.79 kW under the same demand.",
        ),
    ],
)
visual(
    "Timing comparison",
    "Dispatch delay changes the outage cost",
    "diagrams/outcomes",
    [
        ("Automatic", "5 seconds interrupted and 3.72 kWh unserved."),
        ("Conventional", "121 seconds interrupted and 90.08 kWh unserved."),
        (
            "Study assumption",
            "120-second operator dispatch delay. Same transfer plan and 600-second repair horizon.",
        ),
    ],
)
columns(
    "Course mapping",
    "The experiment connects all five units",
    [
        (
            "Units 1 and 2",
            "Resilience, automation, consumer monitoring and outage management.",
        ),
        ("Unit 3", "Feeder protection, remote switch status and supervisory control."),
        (
            "Units 4 and 5",
            "PV integration, islanding limits, live data exchange and imposed delays.",
        ),
    ],
    "Future work could add unbalanced feeders, state estimation and isolated hardware tests.",
)
visual(
    "Conclusion",
    "A healthy route must also carry the load",
    "screenshots/topology",
    [
        ("Key result", "FA1 stays locked while X1 returns supply to the north feeder."),
        (
            "Study boundary",
            "Synthetic balanced model with simplified trips and no field connection.",
        ),
        (
            "Next experiment",
            "Lower the backup rating and explain why the hospital remains supplied.",
        ),
    ],
)
r.save("GridHeal_Presentation.pptx")
