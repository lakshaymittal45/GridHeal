from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b = pw.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader"])
    p = b.new_page(viewport={"width": 1440, "height": 920})
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.goto("http://127.0.0.1:5173")

    def click(text):
        p.get_by_text(text, exact=True).first.click()

    def wait(s):
        p.wait_for_selector(s, timeout=20000)

    click("Launch simulator")
    wait(".viewport canvas")
    p.get_by_title("Reset network").click()
    for camera in ["Axon", "Top", "Street", "ISO"]:
        p.locator('select[aria-label="Camera"]').select_option(camera)
        p.wait_for_timeout(450)
        wait(".viewport canvas")
    click("Manual")
    click("Inject fault")
    wait('.alarm:has-text("Isolated")')
    p.locator(".tag").filter(has_text="X1").click()
    click("Close breaker")
    wait('.alarm:has-text("0 offline")')
    print("manual X1 restored", flush=True)
    p.locator(".inspector button").first.click()
    click("Compare")
    click("Inject fault")
    wait('.alarm:has-text("Restored")')
    click("Compare results")
    wait('section:has-text("121 s interrupted")')
    print("comparison verified", flush=True)
    click("Scenarios")
    p.locator("section").filter(has_text="Limited backup").locator("button").click()
    wait('.alarm:has-text("Partial")')
    click("Analytics")
    wait('section:has-text("20.15")')
    print("limited priority verified", flush=True)
    p.request.post("http://127.0.0.1:5173/api/simulation/reset")
    assert not errors, errors
    b.close()
