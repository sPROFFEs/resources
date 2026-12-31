# Portfolio metadata synchronization

The workflow **Sync portfolio GitHub metadata** checks the curated set of public repositories every six hours (17 minutes past the UTC hour) and can also be started from Actions > Run workflow. It uses the repository's built-in token and commits only when a release/version or star count changes. No personal access token or secret configuration is needed.

- The generator prefers GitHub's latest stable release, then a public prerelease if no stable version is available. Non-version release names are ignored. m365proxy falls back to version tags or its manually maintained version until it publishes a release.
- The full snapshot is in `data/github-projects.json`; `updated_at` is the last metadata change, not the last successful check. An API error aborts the run before publication.
- The page reads the committed public JSON as well as a local fallback. This is intentional: GitHub Pages branch builds are not triggered by pushes made with the built-in Actions token. The live page can receive the latest data directly without a PAT or a change to the Pages settings. If the CDN is unavailable, the page still renders its bundled snapshot and static HTML.
- New cards and descriptions remain curated manually. To add a project, add its repository name to `REPOS`, insert a matching `data-github-repo` element in the HTML, and refresh the snapshot.
- Tests: `python3 -m unittest discover -s scripts -p 'test_sync_github.py' -v` and `node scripts/test_github_sync_js.cjs`.
