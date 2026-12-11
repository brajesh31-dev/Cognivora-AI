"""Exercise the built credential-free chat in local Chromium."""
import argparse
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


def check(browser, url, width, height):
    page = browser.new_page(viewport={"width": width, "height": height})
    origin = urlsplit(url)
    errors, foreign = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def guard(route):
        target = urlsplit(route.request.url)
        if (target.scheme, target.netloc) != (origin.scheme, origin.netloc):
            foreign.append(route.request.url)
            route.abort()
        else:
            route.continue_()

    page.route("**/*", guard)
    response = page.goto(url)
    assert response and response.ok
    expect(page.get_by_role("heading", name="What can I help you with?")).to_be_visible()
    prompt = page.get_by_label("Your question")
    page.get_by_role("button", name="Write code", exact=True).click()
    expect(prompt).to_have_value("Write code")
    prompt.press("Enter")
    expect(page.locator(".assistant").last).to_contain_text("Demo response — coding")
    prompt.fill("Explain a concept")
    prompt.press("Shift+Enter")
    expect(prompt).to_have_value("Explain a concept\n")
    prompt.press("Enter")
    expect(page.locator(".assistant").last).to_contain_text("Demo response — learning")
    expect(page.locator(".turn")).to_have_count(2)
    page.get_by_role("button", name="Regenerate response").click()
    expect(page.locator(".assistant").last).to_contain_text("Demo response — learning")
    expect(page.locator(".turn")).to_have_count(2)
    page.get_by_role("button", name="Edit latest question").click()
    page.get_by_label("Edit latest question").fill("Plan a project")
    page.get_by_role("button", name="Save and resend").click()
    expect(page.locator(".user").last).to_contain_text("Plan a project")
    expect(page.locator(".assistant").last).to_contain_text("Demo response: Clarify")
    expect(page.locator(".turn")).to_have_count(2)
    expect(page.locator(".user").first).to_contain_text("Write code")
    # Cancel immediately after submitting, using DOM actions in the same task
    # sequence so the short deterministic provider cannot win the timing race.
    prompt.fill("Cancel this request")
    prompt.press("Enter")
    page.get_by_role("button", name="Stop", exact=True).click(timeout=3000)
    expect(page.locator(".assistant").last).to_contain_text("Response stopped.")
    page.get_by_role("button", name="Retry response").click()
    expect(page.locator(".assistant").last).to_contain_text("Demo response")
    expect(page.locator(".turn")).to_have_count(3)
    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1")
    page.get_by_role("button", name="+ New chat", exact=True).click()
    expect(page.locator(".turn")).to_have_count(0)
    expect(prompt).to_have_value("")
    expect(page.get_by_role("heading", name="What can I help you with?")).to_be_visible()
    assert not errors, errors
    assert not foreign, foreign
    page.close()
    print(f"Verified chat controls, desktop/mobile layout and zero external requests at {width}x{height}.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url")
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for width, height in [(1440, 900), (390, 844)]:
            check(browser, args.url, width, height)
        browser.close()


if __name__ == "__main__":
    main()
