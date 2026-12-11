"""Exercise the built credential-free chat in local Chromium."""
import argparse
import json
from pathlib import Path
from urllib.parse import urlsplit, urljoin

from playwright.sync_api import expect, sync_playwright


def check(browser, url, width, height):
    page = browser.new_page(viewport={"width": width, "height": height})
    page.context.grant_permissions(["clipboard-read", "clipboard-write"])
    origin = urlsplit(url)
    allowed_root = origin.path.rstrip("/") + "/"
    errors, foreign = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def guard(route):
        target = urlsplit(route.request.url)
        if ((target.scheme, target.netloc) != (origin.scheme, origin.netloc)
                or route.request.method not in {"GET", "HEAD"}
                or not (target.path == allowed_root or target.path.startswith(allowed_root + "assets/")
                        or target.path in {allowed_root + "index.html", allowed_root + "favicon.svg"})
                or target.query):
            foreign.append(route.request.url)
            route.abort()
        else:
            route.continue_()

    page.route("**/*", guard)
    response = page.goto(url)
    assert response and response.ok and page.url == url
    expect(page.locator(".mode")).to_have_text("Demo mode")
    assert page.request.get(urljoin(url, "favicon.svg")).ok
    expect(page.get_by_role("heading", name="What can I help you with?")).to_be_visible()
    prompt = page.get_by_label("Your question")
    page.get_by_role("button", name="Write code", exact=True).click()
    expect(prompt).to_have_value("Write code")
    prompt.press("Enter")
    expect(page.locator(".assistant").last).to_contain_text("Demo response — coding")
    coding = page.locator(".assistant").last
    expect(coding.locator(".formatted-answer h3")).to_have_text("A small JavaScript example")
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
    # Preferences are independent of history and do not save without consent.
    assert page.evaluate("localStorage.getItem('cognivora.preferences.v1') === null")
    page.get_by_text("Prompt library", exact=True).click()
    page.get_by_label("Prompt category").select_option("Coding")
    expect(page.locator(".prompt-list li")).to_have_count(3)
    page.get_by_label("Search prompt templates").fill("debug")
    expect(page.locator(".prompt-list li")).to_have_count(1)
    favorite = page.get_by_role("button", name="Favourite Debug a function", exact=True)
    favorite.click()
    expect(favorite).to_have_attribute("aria-pressed", "true")
    page.get_by_label("Favourites only").check()
    page.get_by_label("Search prompt templates").fill("")
    expect(page.locator(".prompt-list li")).to_have_count(1)
    prompt = page.get_by_label("Your question")
    prompt.fill("Keep my draft")
    page.once("dialog", lambda dialog: dialog.dismiss())
    page.get_by_role("button", name="Debug a function Coding", exact=True).click()
    expect(prompt).to_have_value("Keep my draft")
    page.once("dialog", lambda dialog: dialog.accept())
    page.get_by_role("button", name="Debug a function Coding", exact=True).click()
    expect(prompt).to_have_value("Explain how to debug a function using a minimal reproducible example.")
    expect(page.locator(".turn")).to_have_count(0)
    page.get_by_text("Prompt library", exact=True).click()
    page.get_by_text("Appearance and settings", exact=True).click()
    page.get_by_label("Appearance", exact=True).select_option("light")
    expect(page.locator(".workspace")).to_have_attribute("data-theme", "light")
    assert page.locator(".workspace").evaluate("el => getComputedStyle(el).backgroundColor") == "rgb(248, 249, 252)"
    page.get_by_label("Chat text size").select_option("large")
    expect(page.locator(".workspace")).to_have_attribute("data-font-size", "large")
    assert page.locator("#prompt").evaluate("el => parseFloat(getComputedStyle(el).fontSize)") > 18
    assert page.evaluate("localStorage.getItem('cognivora.preferences.v1') === null")
    page.get_by_label("Save preferences on this device").check()
    page.reload()
    expect(page.locator(".workspace")).to_have_attribute("data-theme", "light")
    expect(page.locator(".workspace")).to_have_attribute("data-font-size", "large")
    page.get_by_text("Appearance and settings", exact=True).click()
    expect(page.get_by_label("Save preferences on this device")).to_be_checked()
    page.emulate_media(color_scheme="light")
    page.get_by_label("Appearance", exact=True).select_option("system")
    assert page.locator(".workspace").evaluate("el => getComputedStyle(el).backgroundColor") == "rgb(248, 249, 252)"
    page.emulate_media(color_scheme="dark")
    assert page.locator(".workspace").evaluate("el => getComputedStyle(el).backgroundColor") == "rgb(16, 17, 25)"
    page.get_by_role("button", name="Reset preferences", exact=True).click()
    expect(page.locator(".workspace")).to_have_attribute("data-theme", "dark")
    expect(page.locator(".workspace")).to_have_attribute("data-font-size", "medium")
    expect(page.get_by_label("Save preferences on this device")).not_to_be_checked()
    assert page.evaluate("localStorage.getItem('cognivora.preferences.v1') === null")
    assert page.evaluate("localStorage.getItem('cognivora.history.v1') === null")
    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1")
    assert not errors, errors
    assert not foreign, foreign
    page.close()
    print(f"Verified chat, history, formatting, clipboard, personalization and zero external requests at {width}x{height}.")


def check_accessibility(browser, url):
    # Targeted browser checks, not a full WCAG conformance audit.
    for width, height in [(1440, 900), (768, 1024), (390, 844), (320, 568), (667, 375)]:
        page = browser.new_page(viewport={"width": width, "height": height}, reduced_motion="reduce")
        errors, foreign = [], []
        origin = urlsplit(url)
        root = origin.path.rstrip("/") + "/"

        def guard(route):
            target = urlsplit(route.request.url)
            if ((target.scheme, target.netloc) != (origin.scheme, origin.netloc)
                    or route.request.method not in {"GET", "HEAD"}
                    or not (target.path == root or target.path.startswith(root + "assets/")
                            or target.path in {root + "index.html", root + "favicon.svg"})
                    or target.query):
                foreign.append(route.request.url)
                route.abort()
            else:
                route.continue_()

        page.route("**/*", guard)
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(url)
        expect(page.get_by_role("main")).to_have_count(1)
        expect(page.get_by_role("heading", level=1)).to_have_text("AI workspace")
        page.keyboard.press("Tab")
        expect(page.get_by_role("link", name="Skip to chat")).to_be_focused()
        page.keyboard.press("Enter")
        expect(page.get_by_role("main")).to_be_focused()
        toggle = page.get_by_role("button", name="Hide tools", exact=True)
        if width <= 680:
            expect(toggle).to_be_visible()
            toggle.click()
            expect(page.get_by_role("button", name="Show tools", exact=True)).to_have_attribute("aria-expanded", "false")
            expect(page.locator("#workspace-tools")).to_be_hidden()
            page.get_by_role("button", name="Show tools", exact=True).click()
            expect(page.locator("#workspace-tools")).to_be_visible()
        else:
            expect(toggle).to_be_hidden()
        prompt = page.get_by_label("Your question")
        expect(prompt).to_have_attribute("aria-describedby", "composer-help demo-disclaimer")
        prompt.fill("Write code")
        prompt.press("Enter")
        expect(page.locator(".sr-announcement")).to_have_text("Demo response ready.")
        expect(page.get_by_role("region", name="javascript code example")).to_have_count(1)
        expect(page.get_by_role("region", name="Response table")).to_have_count(1)
        page.get_by_role("button", name="Edit latest question").click()
        edit = page.get_by_label("Edit latest question")
        expect(edit).to_be_focused()
        edit.press("Escape")
        expect(prompt).to_be_focused()
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1")
        # Verify contrast for the palette's key text and boundary pairs.
        page.get_by_text("Appearance and settings", exact=True).click()
        for theme in ["dark", "light"]:
            page.get_by_label("Appearance", exact=True).select_option(theme)
            ratios = page.locator(".workspace").evaluate(r"""el => {
              // Resolve actual CSS colors rather than assuming six-digit hex;
              // the production minifier can emit short hex or named colors.
              const probe = document.createElement('span');
              probe.hidden = true;
              el.appendChild(probe);
              const L = name => {
                probe.style.color = 'var(' + name + ')';
                const color = getComputedStyle(probe).color;
                const match = color.match(/^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/);
                if (!match) throw Error('Unexpected computed color: ' + color);
                const rgb = match.slice(1).map(Number).map(v => v/255)
                  .map(x => x <= .04045 ? x/12.92 : ((x+.055)/1.055)**2.4);
                return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
              };
              const ratio = (a,b) => (Math.max(L(a),L(b))+.05)/(Math.min(L(a),L(b))+.05);
              const results = [
                ratio('--ink','--canvas'), ratio('--ink','--panel'),
                ratio('--muted','--panel'), ratio('--accent','--panel'),
                ratio('--ink','--raised'), ratio('--accent','--selected'),
                ratio('--border','--panel'), ratio('--border','--raised')
              ];
              probe.remove();
              return results;
            }""")
            assert all(isinstance(value, (int, float)) and value > 0 for value in ratios), ratios
            assert min(ratios[:6]) >= 4.5, (theme, ratios)
            assert min(ratios[6:]) >= 3, (theme, ratios)
        assert page.locator(".workspace").evaluate("el => matchMedia('(prefers-reduced-motion: reduce)').matches")
        assert not errors, errors
        assert not foreign, foreign
        page.close()
        print(f"Verified responsive layout, landmarks, keyboard focus, regions and palette contrast at {width}x{height}.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url")
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for width, height in [(1440, 900), (390, 844)]:
            check(browser, args.url, width, height)
        check_accessibility(browser, args.url)
        browser.close()


if __name__ == "__main__":
    main()
