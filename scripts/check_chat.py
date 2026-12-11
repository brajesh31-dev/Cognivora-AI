"""Exercise the built credential-free chat in local Chromium."""
import argparse
import json
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


def check(browser, url, width, height):
    page = browser.new_page(viewport={"width": width, "height": height})
    page.context.grant_permissions(["clipboard-read", "clipboard-write"])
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
    coding = page.locator(".assistant").last
    expect(coding.locator(".formatted-answer h5")).to_have_text("A small JavaScript example")
    expect(coding.locator(".code-block pre code")).to_contain_text('const greeting = "Hello, Cognivora!";')
    expect(coding.locator(".syntax-keyword").first).to_have_text("const")
    expect(coding.locator("table tbody tr")).to_have_count(2)
    expect(coding.locator("ol li")).to_have_count(3)
    coding.get_by_role("button", name="Copy code", exact=True).click()
    expect(coding.locator(".code-header [role=status]")).to_have_text("Copied.")
    assert page.evaluate("navigator.clipboard.readText()") == 'const greeting = "Hello, Cognivora!";\nconsole.log(greeting);'
    coding.get_by_role("button", name="Copy response", exact=True).click()
    assert page.evaluate("navigator.clipboard.readText()").startswith("Demo response — coding:")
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
    # The prior thread is preserved, but nothing is stored before opt-in.
    assert page.evaluate("localStorage.getItem('cognivora.history.v1') === null")
    page.locator(".history-list").get_by_role("button", name="Write code", exact=True).click()
    expect(page.locator(".turn")).to_have_count(3)
    page.get_by_role("button", name="Rename chat", exact=True).click()
    page.get_by_label("Conversation name").fill("Research workspace")
    page.get_by_role("button", name="Save name").click()
    page.get_by_role("button", name="Pin chat", exact=True).click()
    expect(page.locator(".history-list button").first).to_have_text("★ Research workspace")
    search = page.get_by_label("Search conversations")
    search.fill("Plan a project")
    expect(page.locator(".history-list button")).to_have_count(1)
    search.fill("not present")
    expect(page.get_by_text("No matching conversations.", exact=True)).to_be_visible()
    search.fill("")
    with page.expect_download() as download_info:
        page.get_by_role("button", name="Export chat", exact=True).click()
    download = download_info.value
    assert download.suggested_filename.endswith(".json")
    data = json.loads(Path(download.path()).read_text(encoding="utf-8"))
    assert data["scope"] == "local-demo" and data["title"] == "Research workspace"
    assert len(data["turns"]) == 3
    save = page.get_by_label("Save chats on this device")
    save.check()
    assert page.evaluate("localStorage.getItem('cognivora.history.v1') !== null")
    page.reload()
    expect(page.get_by_label("Save chats on this device")).to_be_checked()
    expect(page.locator(".turn")).to_have_count(3)
    expect(page.locator(".history-list button").first).to_have_text("★ Research workspace")
    page.get_by_label("Save chats on this device").uncheck()
    assert page.evaluate("localStorage.getItem('cognivora.history.v1') === null")
    expect(page.locator(".turn")).to_have_count(3)
    page.get_by_label("Save chats on this device").check()
    page.once("dialog", lambda dialog: dialog.accept())
    page.get_by_role("button", name="Delete chat", exact=True).click()
    expect(page.locator(".turn")).to_have_count(0)
    expect(page.locator(".history-list button")).to_have_count(1)
    page.once("dialog", lambda dialog: dialog.accept())
    page.get_by_role("button", name="Clear all history", exact=True).click()
    expect(page.get_by_label("Save chats on this device")).not_to_be_checked()
    assert page.evaluate("localStorage.getItem('cognivora.history.v1') === null")
    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1")
    # Restored content is untrusted: exercise the real renderer, not only tokens.
    payload = '<img src="https://example.invalid/pixel" onerror="window.__bad=1"><script>window.__bad=1</script> ![img](https://example.invalid/pixel) [bad](javascript:alert(1))'
    page.evaluate("""value => localStorage.setItem('cognivora.history.v1', JSON.stringify({
      version: 1, activeId: 1, chats: [{id: 1, title: 'Safety fixture', pinned: false, renamed: true,
        turns: [{id: 1, prompt: 'Test untrusted content', reply: value, status: 'complete', error: ''}]}]
    }))""", payload)
    page.reload()
    formatted = page.locator(".formatted-answer")
    expect(formatted).to_contain_text(payload)
    expect(formatted.locator("img, script, a, iframe, svg")).to_have_count(0)
    assert page.evaluate("window.__bad === undefined")
    page.once("dialog", lambda dialog: dialog.accept())
    page.get_by_role("button", name="Clear all history", exact=True).click()
    assert page.evaluate("localStorage.getItem('cognivora.history.v1') === null")
    assert not errors, errors
    assert not foreign, foreign
    page.close()
    print(f"Verified chat, history, Markdown, clipboard, inert untrusted content and zero external requests at {width}x{height}.")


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
