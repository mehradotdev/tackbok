# Release notes (maintainers)

Release notes live in one place: the release on GitHub, created with the version
tag (for example `v2.0.0`). The website's `/changelog` page is built from them,
and the app's "What's new" sheet links there, so most readers are people who use
the app, not developers.

## Shape of a release

Each release has two parts: a short summary for everyone, then the full list for
developers.

```markdown
Tackbok 2.0 brings a fresh look, festive themes for the holidays, and faster
cloud backups.

### ✨ New

- Christmas and New Year themes, with their own app icon.
- Tackbok now speaks French, Korean and Russian.

### 👍 Improved

- Cloud backups and restores finish much faster.

### 🐛 Fixed

- Photos no longer go missing after restoring on a new phone.

### ⚠️ Heads up

- Update Tackbok on every device you sync, so they can keep sharing a backup.

<details>
<summary>For developers</summary>

<!-- Paste GitHub's "Generate release notes" output here. -->

</details>
```

### The summary

- Open with one or two sentences on what the release is about.
- Use only the sections that have something in them: **New**, **Improved**,
  **Fixed**, and **Heads up** for anything people must do themselves.
- Write one short line per change, describing what people see or can do. Leave
  out PR numbers, library names and internals.
- One line per change, not per PR. When several PRs built one feature step by
  step, they share one line.
- Leave out work that people using the app never see: website-only changes, CI,
  refactors, dependency updates and other chores. They still appear in the
  developer list.

### The developer list

In the release editor, choose **Generate release notes** and paste the result
inside the `For developers` block. It lists every merged PR, chores included,
plus new contributors and the compare link. Nothing needs to be filtered by hand.

## Store text

The stores show their own "What's new" text. Write one version from the same
summary, in a livelier voice with emoji, and keep it to 500 characters or fewer
(Google Play's limit). Use it as is for Google Play and Galaxy Store; for the
App Store, remove the emoji before pasting.

Store text is not added to the GitHub release, so the changelog page stays the
plain version.

## Publishing

1. Draft the release on GitHub for the new tag, as above. An agent can prepare
   the summary and the store text from the PRs merged since the last tag; the
   maintainer edits and approves them.
2. Publish the release. The `Deploy website on release` workflow rebuilds and
   deploys the website from `main`, so `/changelog` updates within minutes.
   Editing, unpublishing or deleting a release deploys again, so a removed
   release disappears from `/changelog` too. GitHub runs this only for releases
   whose tag points at a commit that contains the workflow (v2.0.0 and later);
   after changing an older release, run the workflow by hand. The workflow can also be run by
   hand from the Actions tab.
   After deploying, it tells Bing that `/changelog` changed (through
   [IndexNow](https://www.indexnow.org/)). Releases up to v2.0.1 were tagged
   before that step existed, so for those, run `bun run indexnow /changelog` from
   `apps/website` once the page is live. Do the same for any other page that changes.
3. Paste the store text into each store with the new build (without emoji for
   the App Store).

The workflow needs two GitHub repository secrets (Settings → Secrets and
variables → Actions): `CLOUDFLARE_API_TOKEN` (a token with
the **Workers Scripts: Edit** permission) and `CLOUDFLARE_ACCOUNT_ID`. Without
them it skips the deploy and says so in the run summary.
