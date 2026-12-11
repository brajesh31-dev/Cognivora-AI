"""Create and verify a deterministic inventory of the staged static artifact."""
import argparse
import hashlib
import json
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from urllib.request import HTTPRedirectHandler, build_opener

MANIFEST = "build-info.json"

def digest(data):
    return hashlib.sha256(data).hexdigest()

def inventory(root):
    files = {}
    for path in sorted(root.rglob("*")):
        if path.is_symlink():
            raise SystemExit("Unexpected symlink: " + str(path))
        if path.is_file() and path.name != MANIFEST:
            files[path.relative_to(root).as_posix()] = digest(path.read_bytes())
    if not {"index.html", "favicon.svg", "THIRD_PARTY_NOTICES.txt"}.issubset(files):
        raise SystemExit("Missing required static assets")
    if not any(name.startswith("assets/") and name.endswith(".js") for name in files):
        raise SystemExit("Missing JS bundle")
    return files

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=["create", "verify", "live"])
    parser.add_argument("sha")
    parser.add_argument("--root", default="dist", type=Path)
    parser.add_argument("--url")
    args = parser.parse_args()
    path = args.root / MANIFEST
    if args.mode == "create":
        path.write_text(json.dumps({"sha": args.sha, "files": inventory(args.root)}, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    data = json.loads(path.read_text(encoding="utf-8"))
    if data != {"sha": args.sha, "files": inventory(args.root)}:
        raise SystemExit("Staged artifact does not match revision or hashes")
    if args.mode == "live":
        if args.url != "https://brajesh31-dev.github.io/Cognivora-AI/":
            raise SystemExit("Unexpected live deployment URL")
        opener = build_opener(NoRedirect())
        for name in [MANIFEST, *data["files"]]:
            url = urljoin(args.url, name)
            if not url.startswith(args.url) or urlsplit(url).query:
                raise SystemExit("Unexpected asset URL")
            with opener.open(url, timeout=25) as response:
                remote = response.read()
            expected = path.read_bytes() if name == MANIFEST else (args.root / name).read_bytes()
            if digest(remote) != digest(expected):
                raise SystemExit("Live artifact differs: " + name)
    print(f"{args.mode}: {args.sha}; {len(data['files'])} hashed assets verified.")

if __name__ == "__main__":
    main()
