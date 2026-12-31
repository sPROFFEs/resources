import datetime as dt
import json
from pathlib import Path
import tempfile
import unittest
from sync_github import collect_project, write_snapshot


def fake(name, *, latest=None, releases=(), tags=(), stars=7, private=False):
    def get(path, **kwargs):
        if "/releases/latest" in path:
            return latest
        if "/releases?" in path:
            return list(releases)
        if "/tags?" in path:
            return list(tags)
        return {"full_name": f"sPROFFEs/{name}", "private": private, "stargazers_count": stars}
    return get


class SyncTests(unittest.TestCase):
    def test_latest_release(self):
        result = collect_project("GreyTab", fake("GreyTab", latest={"tag_name": "v1.2.3"}))
        self.assertEqual(result, {"stars": 7, "version": "v1.2.3", "version_source": "release"})

    def test_prerelease_fallback_and_excludes_drafts(self):
        result = collect_project("mayhem-portapack-enchanced", fake("mayhem-portapack-enchanced", releases=[
            {"tag_name": "v9.0.0", "draft": True},
            {"tag_name": "v1.0.0-alpha", "prerelease": True}]))
        self.assertEqual(result["version"], "v1.0.0-alpha")
        self.assertEqual(result["version_source"], "prerelease")

    def test_no_release(self):
        result = collect_project("GUEST", fake("GUEST", stars=0))
        self.assertEqual(result, {"stars": 0, "version": None, "version_source": None})

    def test_nonversion_release_not_displayed(self):
        result = collect_project("AnimeDeskRice", fake("AnimeDeskRice", latest={"tag_name": "Desktop_Themes"}))
        self.assertIsNone(result["version"])

    def test_tag_and_manual_fallback(self):
        result = collect_project("m365proxy", fake("m365proxy", tags=[{"name":"v0.9.1"}]))
        self.assertEqual(result["version_source"], "tag")
        self.assertEqual(result["version"], "v0.9.1")
        self.assertEqual(collect_project("m365proxy", fake("m365proxy"))["version_source"], "manual")

    def test_private_repo_rejected(self):
        with self.assertRaises(RuntimeError):
            collect_project("GUEST", fake("GUEST", private=True))

    def test_idempotent_and_changed_stars(self):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory) / "snapshot.json"
            now = dt.datetime(2026, 12, 31, tzinfo=dt.timezone.utc)
            self.assertTrue(write_snapshot(output, {"GUEST": {"stars": 1}}, now))
            old = output.read_bytes()
            self.assertFalse(write_snapshot(output, {"GUEST": {"stars": 1}}, now + dt.timedelta(days=1)))
            self.assertEqual(output.read_bytes(), old)
            self.assertTrue(write_snapshot(output, {"GUEST": {"stars": 2}}, now + dt.timedelta(days=1)))
            self.assertEqual(json.loads(output.read_text())["projects"]["GUEST"]["stars"], 2)

if __name__ == "__main__":
    unittest.main()
