# Restore source

Pinned known-good copies of the entry page and the two Jack scripts, kept so a recovery never depends on git history surviving.

**Do not edit these files by hand.** They are a restore source only: the live versions are the ones in the repo root. To update them, copy the good live file over the copy here in one commit.

The guard workflow `.github/workflows/guard-entry-files.yml` restores a missing root file from its last commit, and falls back to the copy here when that commit's version is itself broken.

## The .min files
index.html serves the generated files (`*.min.js`, `*.min.css`). They are not pinned
here on purpose: a pinned copy of a generated file goes stale the moment its source
changes. The guard rebuilds a missing .min from its source with terser or csso, and
`build-minified.yml` regenerates all of them on every push. `pdfjs-lib.min.js` and
`pdfjs-worker.min.js` are vendored with no source and are never rebuilt.
