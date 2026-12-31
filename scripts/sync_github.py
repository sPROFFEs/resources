#!/usr/bin/env python3
"""Refresh the public, curated portfolio metadata. Standard library only."""
import argparse
import datetime as dt
import json
import os
from pathlib import Path
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

OWNER = "sPROFFEs"
REPOS = (
    "PrAImate", "GreyTab", "polymorph-studio", "DorkQuery", "vitreo-launcher",
    "m365proxy", "Aoede", "StreamVault", "ClamAV-GUI", "GUEST", "cve-parser",
    "mitmrouter", "mayhem-portapack-enchanced", "LinuxMemMapper",
    "sproffes.github.io", "AnimeDeskRice", "Nexcloud-cloudflared",
    "backyard-monsters-refitted-webplayer",
)
MANUAL_VERSIONS = {"m365proxy": "v0.9.0"}
VERSION = re.compile(r"^v?\d+(?:\.\d+){1,3}(?:[-+._][A-Za-z0-9._+-]+)?$")
DEFAULT_OUTPUT = Path(__file__).resolve().parents[1] / "data/github-projects.json"


def request_json(path, *, allow_missing=False):
    base = "https://api.github.com"
    headers = {"Accept": "application/vnd.github+json",
               "X-GitHub-Api-Version": "2022-11-28",
               "User-Agent": "sPROFFEs-portfolio-sync"}
    token = os.environ.get("GH_TOKEN")
    if token:
        headers["Authorization"] = f"Bearer {token}"
    request = urllib.request.Request(base + path, headers=headers)
    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            return json.load(response)
    except urllib.error.HTTPError as error:
        if allow_missing and error.code == 404:
            return None
        raise RuntimeError(f"GitHub API {error.code} for {path}") from None


def version_from_release(release):
    if not isinstance(release, dict) or release.get("draft"):
        return None
    tag = release.get("tag_name")
    if isinstance(tag, str) and len(tag) <= 80 and VERSION.fullmatch(tag):
        return tag
    return None


def collect_project(name, get=request_json):
    path = f"/repos/{OWNER}/{urllib.parse.quote(name, safe='')}"
    repo = get(path)
    if repo.get("private") is not False or repo.get("full_name", "").lower() != f"{OWNER}/{name}".lower():
        raise RuntimeError(f"Unexpected or nonpublic repository: {name}")
    stars = repo.get("stargazers_count")
    if type(stars) is not int or stars < 0:
        raise RuntimeError(f"Invalid star count: {name}")

    latest = get(path + "/releases/latest", allow_missing=True)
    tag = version_from_release(latest)
    source = "release" if tag else None
    if not tag:
        releases = get(path + "/releases?per_page=100")
        valid = [r for r in releases if version_from_release(r)]
        # Prefer formal stable releases, then public prereleases; don't use drafts.
        stable = next((r for r in valid if not r.get("prerelease")), None)
        chosen = stable or next(iter(valid), None)
        if chosen:
            tag = version_from_release(chosen)
            source = "prerelease" if chosen.get("prerelease") else "release"
    if not tag:
        # Only repositories with manually maintained versions opt into tag fallback.
        # Avoid treating upstream fork tags or non-version release names as our release.
        if name in MANUAL_VERSIONS:
            tags = get(path + "/tags?per_page=100")
            tag = next((t["name"] for t in tags if isinstance(t.get("name"), str)
                        and len(t["name"]) <= 80 and VERSION.fullmatch(t["name"])), None)
            source = "tag" if tag else "manual"
            tag = tag or MANUAL_VERSIONS[name]

    return {"stars": stars, "version": tag, "version_source": source}


def write_snapshot(output, projects, now=None):
    old = json.loads(output.read_text(encoding="utf-8")) if output.exists() else {}
    if old.get("schema_version") == 1 and old.get("projects") == projects:
        print("No changes to versions or stars.")
        return False
    now = now or dt.datetime.now(dt.timezone.utc)
    snapshot = {"schema_version": 1, "updated_at": now.isoformat(timespec="seconds").replace("+00:00", "Z"),
                "projects": projects}
    output.parent.mkdir(parents=True, exist_ok=True)
    temp = output.with_suffix(".tmp")
    temp.write_text(json.dumps(snapshot, ensure_ascii=False, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    temp.replace(output)
    print(f"Updated {len(projects)} public repositories.")
    return True


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    args = parser.parse_args()
    # Do not publish a partial snapshot if any API call fails.
    projects = {name: collect_project(name) for name in REPOS}
    write_snapshot(args.output, projects)


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(f"Sync failed: {error}", file=sys.stderr)
        sys.exit(1)
