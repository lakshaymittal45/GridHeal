from playwright.sync_api import sync_playwright
from pathlib import Path
import sys, json

with sync_playwright() as pw:
    b = pw.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader"])
    p = b.new_page(viewport={"width": 1500, "height": 940})
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on(
        "console",
        lambda m: print(m.text[:220], flush=True) if m.type == "error" else None,
    )
    root = "http://127.0.0.1:5173"

    def post(url, **body):
        r = p.request.post(root + "/api/" + url, data=body)
        assert r.ok, r.text()
        return r.json()

    def snap(name):
        p.wait_for_timeout(1350)
        print(name, errors, flush=True)
        p.screenshot(path="docs/screenshots/" + name + ".png", timeout=30000)

    post("simulation/reset")
    p.goto(root)
    p.wait_for_selector("canvas", timeout=45000)
    snap("landing")
    p.get_by_text("Launch simulator").click()
    p.wait_for_selector(".viewport canvas")
    snap("normal")
    if "check" in sys.argv:
        sys.exit()
    p.locator(".tag").filter(has_text="hospital").first.click()
    p.wait_for_selector(".inspector")
    snap("inspector")
    p.locator(".inspector button").first.click()
    post("scenarios/run", scenario="single", delay=4)
    post("simulation/pause")
    snap("fault")
    state = post("simulation/step")
    while state["stage"] == "Detected":
        state = post("simulation/step")
    snap("isolated")
    while state["stage"] != "Restored" and state["time"] < 14:
        state = post("simulation/step")
    assert state["stage"] == "Restored"
    snap("restored")
    p.get_by_text("Topology", exact=True).click()
    snap("topology")
    p.get_by_text("Analytics", exact=True).click()
    snap("analytics")
    post("simulation/reset")
    p.set_viewport_size({"width": 390, "height": 844})
    p.get_by_text("Simulator", exact=True).click()
    snap("mobile")
    assert not errors, errors
    b.close()
