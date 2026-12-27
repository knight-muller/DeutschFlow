from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
pages = [root / "app/src/main/assets/www/index.html"]
desktop = root / "DeutschFlow_电脑版.html"
if desktop.exists():
    pages.append(desktop)

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="msedge")
    for path in pages:
        page = browser.new_page(viewport={"width": 375, "height": 812})
        page.set_default_timeout(5000)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(path.as_uri())
        page.evaluate("openBooks()")
        assert page.evaluate("BOOKS.length === 20 && bookTerms.length === 300 && bookTerms.every(([word]) => !!OFFLINE_SPEECH[word])")
        page.click('[data-book="1"]')
        assert page.locator("#lessonPick").input_value() == "10"
        page.click("[data-term='150']")
        page.wait_for_function("bookAudio && bookAudio.currentTime > 0")
        page.click("#bookStart")
        page.wait_for_selector("#bookTask")
        assert not errors, errors
        print(path.name, "OK")
        page.close()
    browser.close()
