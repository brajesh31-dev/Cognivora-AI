"""Audit an exact tracked-source archive without extracting or executing it."""
import argparse
import hashlib
import subprocess
import tarfile
from pathlib import Path, PurePosixPath
from check_secrets import RULES

REQUIRED = {"LICENSE", "LICENSE_SCOPE.md", "README.md", "package.json", "package-lock.json", "src/App.jsx", "src/services/demoProvider.js"}
FORBIDDEN_PARTS = {".git", "node_modules", "dist", "coverage", "private-preview", "private-review", "__pycache__"}
FORBIDDEN_SUFFIXES = {".zip", ".7z", ".rar", ".tar", ".gz", ".pem", ".key", ".p12", ".pfx"}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("sha")
    args = parser.parse_args()
    if subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip() != args.sha:
        raise SystemExit("Source revision mismatch")
    expected = set(subprocess.check_output(["git", "ls-tree", "-r", "--name-only", "-z", args.sha]).decode().rstrip("\0").split("\0"))
    seen = set()
    with tarfile.open(args.archive, "r:*") as archive:
        for entry in archive:
            path = PurePosixPath(entry.name)
            if path.is_absolute() or ".." in path.parts or any(part in FORBIDDEN_PARTS for part in path.parts):
                raise SystemExit("Unsafe archive path: " + entry.name)
            if entry.isdir():
                continue
            if not entry.isfile() or entry.name in seen:
                raise SystemExit("Unexpected archive member: " + entry.name)
            seen.add(entry.name)
            if path.suffix.lower() in FORBIDDEN_SUFFIXES or path.name.startswith(".env") or path.name in {"credentials.json", "id_rsa", "id_ed25519"}:
                raise SystemExit("Private file type: " + entry.name)
            data = archive.extractfile(entry).read()
            original = subprocess.check_output(["git", "show", args.sha + ":" + entry.name])
            if data != original:
                raise SystemExit("Source bytes differ: " + entry.name)
            for name, rule in RULES.items():
                if rule.search(data):
                    raise SystemExit("Credential pattern in " + entry.name + ": " + name)
    if seen != expected or not REQUIRED.issubset(seen):
        raise SystemExit("Source archive inventory mismatch")
    print(f"Audited exact source {args.sha}: {len(seen)} regular files, no private artifacts or matched credentials.")
    print("Source archive SHA256: " + hashlib.sha256(args.archive.read_bytes()).hexdigest())

if __name__ == "__main__":
    main()
