"""Check tracked files and production output; report rule names, never values."""
import argparse
import re
import subprocess
from pathlib import Path
from urllib.parse import unquote_to_bytes

RULES = {
    "google credential": re.compile(rb"AIza[0-9A-Za-z_-]{35}"),
    "github credential": re.compile(rb"(?:gh[pousr]_[0-9A-Za-z]{30,}|github_pat_[0-9A-Za-z_]{40,})"),
    "private key": re.compile(rb"-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----"),
    "aws credential": re.compile(rb"(?:AKIA|ASIA)[A-Z0-9]{16}"),
    "model credential": re.compile(rb"sk-(?:proj-)?[A-Za-z0-9_-]{32,}"),
}

# This is a conservative artifact deny scan, not a URL allowlist or sanitizer.
# Match literal provider names anywhere in the bytes, even in malformed URLs,
# userinfo, longer hostnames or non-URL text. Escaped dots are literal DNS
# separators. Case folding and one percent-decoding pass extend old coverage.
PROVIDER_ENDPOINT = re.compile(
    rb"(?:generativelanguage\.googleapis\.com|api\.openai\.com)",
    re.IGNORECASE,
)


def has_provider_endpoint(data):
    """Detect forbidden literal provider names without accepting any URL."""
    if PROVIDER_ENDPOINT.search(data):
        return True
    return bool(PROVIDER_ENDPOINT.search(unquote_to_bytes(data)))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dist", action="store_true")
    args = parser.parse_args()
    if args.dist:
        paths = sorted(p for p in Path("dist").rglob("*") if p.is_file())
        if not Path("dist/index.html").is_file():
            raise SystemExit("Missing production artifact")
    else:
        raw = subprocess.check_output(["git", "ls-files", "-z"])
        paths = [Path(p.decode("utf-8")) for p in raw.split(b"\0") if p]
    failures = 0
    for path in paths:
        if path.suffix.lower() in {".zip", ".7z", ".rar", ".tar", ".gz"} or path.name in {".env", "id_rsa", "id_ed25519", "credentials.json"} or (path.name.startswith(".env.") and path.name != ".env.example"):
            print(f"FAIL {path}: private file type")
            failures += 1
            continue
        data = path.read_bytes()
        for label, rule in RULES.items():
            if rule.search(data):
                print(f"FAIL {path}: {label}")
                failures += 1
        if args.dist and has_provider_endpoint(data):
            print(f"FAIL {path}: unexpected model endpoint")
            failures += 1
    print(f"Checked {len(paths)} files; {failures} findings (values not printed).")
    if failures:
        raise SystemExit(1)

if __name__ == "__main__":
    main()
