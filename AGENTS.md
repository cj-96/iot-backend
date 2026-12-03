# iot-backend

## Agent skills

### Issue tracker

Issues and specs live as GitHub issues in `cj-96/iot-backend`, read and written with the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Local notes

### TODO file

`docs/TODO.md` is a personal scratchpad. Do not read it unless the user explicitly asks you to.

### Shared code in tests

Import shared code from `@app/common/*` subpaths in Jest tests; the barrel loads ConfigModule and breaks Jest's CJS transform.

## Git workflow

### Commits

Always ask the user for explicit permission before creating a commit. Show the files to be staged and the commit message first, then wait for approval. This also applies to history-changing operations such as `commit --amend`, `rebase`, and `reset`. Do not commit until approved.
