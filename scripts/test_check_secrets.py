"""Defensive scanner regression tests using exclusively synthetic fixtures."""
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from check_secrets import RULES, has_provider_endpoint

SCRIPT = Path(__file__).with_name("check_secrets.py").resolve()


class ProviderEndpointTests(unittest.TestCase):
    def test_original_literals_and_non_url_bytes(self):
        for data in (b"generativelanguage.googleapis.com", b"api.openai.com"):
            with self.subTest(data=data):
                self.assertTrue(has_provider_endpoint(data))
                self.assertTrue(has_provider_endpoint(b"\x00prefix-" + data + b"-suffix\xff"))

    def test_case_insensitive(self):
        for data in (b"HTTPS://GENERATIVELANGUAGE.GOOGLEAPIS.COM/v1", b"https://Api.OpenAI.Com/v1"):
            self.assertTrue(has_provider_endpoint(data))

    def test_ports_paths_and_dns_root_dot(self):
        for data in (b"https://api.openai.com.:443/v1", b"//generativelanguage.googleapis.com:443/v1"):
            self.assertTrue(has_provider_endpoint(data))

    def test_subdomains_and_deceptive_suffixes(self):
        for data in (b"https://sub.api.openai.com/", b"https://api.openai.com.example.invalid/"):
            self.assertTrue(has_provider_endpoint(data))

    def test_userinfo_and_path_are_not_trusted(self):
        for data in (b"https://api.openai.com@example.invalid/", b"https://example.invalid/api.openai.com"):
            self.assertTrue(has_provider_endpoint(data))

    def test_percent_encoded_host(self):
        for data in (b"https://api%2eopenai%2Ecom/", b"https://%67enerativelanguage.googleapis.com/"):
            self.assertTrue(has_provider_endpoint(data))

    def test_malformed_urls_are_still_detected(self):
        self.assertTrue(has_provider_endpoint(b"http://[api.openai.com"))
        self.assertTrue(has_provider_endpoint(b"\xffapi.openai.com\x00"))

    def test_dots_are_literal(self):
        self.assertFalse(has_provider_endpoint(b"generativelanguageXgoogleapisYcom"))
        self.assertFalse(has_provider_endpoint(b"apiXopenaiYcom"))

    def test_unrelated_static_text(self):
        for data in (b"", b"https://example.invalid/static.js", b"http://www.w3.org/2000/svg", b"/api/chat"):
            self.assertFalse(has_provider_endpoint(data))

    def test_existing_credential_rules_remain_effective(self):
        # Deliberately constructed fake strings: no real or archived key.
        fixtures = {
            "google credential": b"AIza" + b"0" * 35,
            "github credential": b"ghp_" + b"0" * 36,
            "private key": b"-----BEGIN " + b"PRIVATE KEY-----",
            "aws credential": b"AKIA" + b"0" * 16,
            "model credential": b"sk-" + b"0" * 32,
        }
        self.assertEqual(set(fixtures), set(RULES))
        for label, fake in fixtures.items():
            self.assertIsNotNone(RULES[label].search(fake))

    def test_dist_cli_rejects_endpoint_and_never_prints_bytes(self):
        with tempfile.TemporaryDirectory() as directory:
            dist = Path(directory) / "dist"
            dist.mkdir()
            (dist / "index.html").write_text("<html>local demo</html>", encoding="utf-8")
            cmd = [sys.executable, str(SCRIPT), "--dist"]
            good = subprocess.run(cmd, cwd=directory, capture_output=True, text=True)
            self.assertEqual(good.returncode, 0, good.stdout + good.stderr)
            fixture = b"unique-fixture https://api.openai.com/v1"
            (dist / "app.js").write_bytes(fixture)
            bad = subprocess.run(cmd, cwd=directory, capture_output=True, text=True)
            self.assertEqual(bad.returncode, 1)
            self.assertIn("unexpected model endpoint", bad.stdout)
            self.assertNotIn("unique-fixture", bad.stdout + bad.stderr)

    def test_dist_cli_rejects_private_file(self):
        with tempfile.TemporaryDirectory() as directory:
            dist = Path(directory) / "dist"
            dist.mkdir()
            (dist / "index.html").write_text("<html>local demo</html>", encoding="utf-8")
            (dist / ".env").write_text("fictional fixture", encoding="utf-8")
            result = subprocess.run([sys.executable, str(SCRIPT), "--dist"], cwd=directory, capture_output=True, text=True)
            self.assertEqual(result.returncode, 1)
            self.assertIn("private file type", result.stdout)
            self.assertNotIn("fictional fixture", result.stdout + result.stderr)


if __name__ == "__main__":
    unittest.main()
