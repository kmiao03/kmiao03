# Profile upkeep

Edit `README.md` directly outside the two `WRITING` markers.

**Refresh recent writing** checks [the site's public index](https://kmiao03.github.io/writing.json) hourly and on manual runs from the default branch. It uses the repository's built-in Actions token to commit only changed lists. The site needs to publish the index first. No cross-repository secret is needed.

The index is a newest-first array of objects with `title`, `date` (`YYYY-MM-DD`), absolute site `url` and `lang` (`en` or `zh-CN`). The profile shows up to five posts. An empty list clears the entries. A failed fetch or invalid entry leaves the previous README intact.

Run `node --test .github/scripts/writing.test.mjs` offline. To refresh locally from the published index, run `node .github/scripts/writing.mjs` with Node.js 22 or newer.

After 60 days without activity, GitHub may [disable the schedule](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows). Open **Actions → Refresh recent writing** to enable it and run it manually.
