# Repo Security Onboarding — Apply the Same Protection to Your Repo

This guide is the playbook we used to remediate the **vite drainer / crypto-stealer
incident** (`f60b04c`) across our org's repos and to **prevent it from ever
happening again**. It was applied and verified on `psp_mobile_app`,
`jaiapp`, `Pronunci-mobileapp-main`, `jai_web_application`, and
`patient_support_program`.

Follow the steps in order. Every step is copy-paste friendly.

---

## 1. The attack we're defending against

An attacker force-pushed a poisoned commit onto **every branch** of a repo. The
malware appended an obfuscated script to `tailwind.config.js` that:

- Polled Ethereum RPC (`eth_getBlockByNumber`) to detect wallet activity,
- Exfiltrated the wallet/private key via base64 headers (`x-payload-b64`) to a
  C2 endpoint (`0x/ls`),
- Spawned hidden `node -e` processes (`child_process` with `windowsHide: true`
  and `detached: true`),
- Sent funds to attacker wallet `0xa322e5f3...`.

The goal is: **malware never enters history, and if it does, the push fails.**

---

## 2. The prevention suite (copy these 8 files + .gitignore line)

All files below exist in this repo already. Copy them into your repo
(preserving the directory structure) and commit.

| File | Purpose |
|------|---------|
| `scripts/scan-malware.sh` | The scanner (working tree, full git history, ranges, single path) |
| `scripts/install-hooks.sh` | Installs the hooks; hardened with `set -euo pipefail` + symlink validation |
| `scripts/install-hooks.js` | **Cross-platform** installer (Node) — auto-runs on `npm install`; uses `core.hooksPath` so **no symlinks** (Windows-safe) |
| `.gitattributes` | Forces **LF line endings** so bash hooks/scanner work on Windows (Git Bash) |
| `.githooks/pre-commit` | Cheap working-tree scan before every commit |
| `.githooks/pre-push` | Scans working tree **and** the exact commits being pushed |
| `.github/workflows/security-scan.yml` | Server-side backstop on every push/PR |
| `SECURITY.md` | Policy + incident runbook |
| `.gitignore` | Append: `*-forensics-*.bundle` |

> **Keep signatures in sync.** The signature list lives in three places that
> must match: `scripts/scan-malware.sh`, `.github/workflows/security-scan.yml`
> (which just runs the script — good), and `SECURITY.md`.

---

## 3. How each layer works

### 3.1 Scanner — `scripts/scan-malware.sh`
```bash
./scripts/scan-malware.sh            # working tree (default)
./scripts/scan-malware.sh --tree     # same as above
./scripts/scan-malware.sh --git      # every reachable blob across all refs/history
./scripts/scan-malware.sh --range A..B  # only objects introduced by B
./scripts/scan-malware.sh --path src/   # a specific directory
./scripts/scan-malware.sh --list     # print signatures
```
Exit codes: `0` = clean (PASS), `1` = at least one hit (BLOCK), `2` = usage error.

Important details:
- **Self-exclusion:** files that *document* the signatures
  (`scan-malware.sh`, `install-hooks.sh`, `install-hooks.js`, `pre-commit`,
  `pre-push`, `security-scan.yml`, `SECURITY.md`, `RUN_GUIDE.md`) are
  allowlisted by basename so the tool doesn't flag its own documentation.
- **`--git` scans the cwd's repo** — `cd` into the target repo first, then run
  it with no path argument.

### 3.2 Hooks
- **`pre-commit`** — runs `scan-malware.sh --tree`. Catches malware at the
  earliest point, before it enters local history.
- **`pre-push`** — first scans the working tree, then reads the push refs from
  stdin and scans `remote..local` (the *exact new commits*). New remote
  branches scan their full local history. Blocks the push on any hit.

Both hooks **walk up from their own location** to find
`scripts/scan-malware.sh`, so they work whether installed via symlink in
`.git/hooks/` or run directly from `.githooks/`.

### 3.3 Installers — `scripts/install-hooks.sh` and `scripts/install-hooks.js`
```bash
./scripts/install-hooks.sh                     # symlink mode (macOS/Linux)
./scripts/install-hooks.sh --core-hooks-path   # no-symlink mode (Windows)
node scripts/install-hooks.js                  # cross-platform (Node); = --core-hooks-path
```
- **Symlink mode:** creates `.git/hooks/pre-commit` and `.git/hooks/pre-push`
  as symlinks into `.githooks/`. Backs up any pre-existing real hook file.
- **Hardened:** `set -euo pipefail`; fails immediately if `ln -sf` fails; after
  installing, **validates** each hook is a symlink pointing at the right source
  and is executable; fails if zero hooks were installed.
- **`--core-hooks-path` / Node mode:** runs `git config core.hooksPath .githooks`.
  No symlinks needed — required on Windows where symlink creation may need
  Developer Mode / elevated permissions. The Node installer (`install-hooks.js`)
  always uses this mode and is what `npm install` runs automatically.

**Verify installation:**
```bash
ls -la .git/hooks/pre-commit .git/hooks/pre-push   # must be symlinks → .githooks/
git config --get core.hooksPath                    # ".githooks" if using that mode
```

### 3.4 Windows compatibility + automatic install
- **Everything is Git Bash-ready.** The scanner, hooks and both installers use
  only standard tools that ship with **Git for Windows** (`bash`, `grep`,
  `tr`, `sed`, `awk`, `readlink`, `git`). No Linux-only commands.
- **CRLF is the #1 Windows gotcha.** If Git checks out `.sh` / hook files with
  CRLF, `#!/usr/bin/env bash` breaks with `$'\r': command not found` and the
  hooks **silently stop running**. The committed `.gitattributes` forces LF for
  `*.sh`, `.githooks/*`, `scripts/install-hooks.js` and the workflow YAML.
- **Symlinks need Developer Mode** on Windows — so prefer `--core-hooks-path`
  or the Node installer there (no symlinks involved).
- **Automatic install — no manual step.** Hooks are per-checkout (not inherited
  by `clone`/`pull`). The repo's `package.json` `postinstall` runs
  `node scripts/install-hooks.js` on **every `npm install`**, so a fresh
  `npm install` re-arms the hooks for every developer, on any OS.
  - Repos with an existing postinstall chain it:
    `"postinstall": "patch-package && node scripts/install-hooks.js"`.
  - Repos without a package.json (e.g. `jai_web_application`) ship a **minimal
    `package.json`** whose only script is `postinstall`, so `npm install` just
    arms the hooks.
  - If a developer never runs `npm install`, the one-time manual fallback is
    `node scripts/install-hooks.js` or `./scripts/install-hooks.sh --core-hooks-path`.

---

## 4. Runtime-validate the hooks (do this once per setup)

Positive test (expect exit 0, PASS):
```bash
bash .githooks/pre-commit
```

Negative test (expect exit 1, BLOCK):
```bash
echo 'const w = "0xa322e5f3d311d3080e6f0121063e9adc2490ef1a";' > /tmp/poison.js
cp /tmp/poison.js .verify_poison_test.js
bash .githooks/pre-commit        # must FAIL
# then delete .verify_poison_test.js and confirm PASS again
```

---

## 5. Scan the full history of a repo (the "is it already poisoned?" check)

```bash
cd /path/to/repo
bash /path/to/scripts/scan-malware.sh --git
# Expect: Scanned N blob(s). / RESULT: PASS
```

If it FAILs, find the offending objects and where they came from:
```bash
git rev-list --all --objects | grep <path_or_hint>
git log --find-object=<blob_sha>
git merge-base --is-ancestor <commit> HEAD && echo ancestor || echo NOT-ancestor
```

---

## 6. Remediating an already-poisoned repo (the incident runbook)

Full detail is in `SECURITY.md` §2. The short version:

1. **Preserve evidence first** — create a bundle, don't delete yet:
   ```bash
   git bundle create <repo>-forensics-<timestamp>.bundle --all
   ```
2. **Never `git pull` the suspect remote** — clone fresh to a temp dir.
3. Identify the **last clean commit** per branch (scan full history).
4. **Force-push clean tips** (default branch needs a temp default change on
   GitHub, or use a full SHA push):
   ```bash
   git push --force origin <clean_sha>:refs/heads/<branch>
   ```
5. **Delete attacker-created branches.**
6. Re-scan a fresh clone → must PASS.
7. Add the prevention suite (this guide) so it can't recur.

---

## 7. CI — the server-side backstop

`.github/workflows/security-scan.yml` runs on every push and PR:
- Scans the working tree.
- Computes the push/PR range (`before..after`, or full branch for new branches)
  and scans the new objects.
- Emits a **warning on force-push / non-fast-forward pushes** (the exact
  technique the attacker used).

Enable **branch protection** on GitHub (Settings → Branches) so `main` /
`latest-code` can't be force-pushed or deleted by anyone.

---

## 8. Developer checklist (per new repo)

1. Copy the 8 prevention files + `.gitignore` line; commit.
2. Arm the hooks:
   - Repos with a package.json: just run `npm install` (postinstall does it).
   - Otherwise: `node scripts/install-hooks.js` (Windows too) or
     `./scripts/install-hooks.sh` (macOS/Linux).
3. Verify: `git config --get core.hooksPath` → `.githooks` (or
   `ls -la .git/hooks/pre-commit .git/hooks/pre-push` for symlink mode).
4. Run the positive + negative runtime tests (§4).
5. Scan full history with `--git` → expect PASS.
6. Add the GitHub Actions workflow + enable branch protection on the web.
7. Add a line in `SECURITY.md` §1.5 noting the repo is onboarded.

---

## 9. Files already onboarded (for reference)

| Repo | Branch(es) protected | Status |
|------|----------------------|--------|
| `psp_mobile_app` | `DipeshMajithia` | ✅ suite committed (`c1c8ad5`, Windows/auto-install `54ccd6e`), hooks verified |
| `jai_web_application` | `main` + `latest-code` (`b05f7f09`) | ✅ suite committed, Windows/auto-install `db4935e0` |
| `jaiapp` | `main` | ✅ suite committed, Windows/auto-install `9347de9` |
| `Pronunci-mobileapp-main` | `DipeshMajithia` | ✅ suite committed, Windows/auto-install `f08e1cc` |
| `patient_support_program` | `latest_code` (source of truth) | ✅ suite committed, Windows/auto-install, hooks verified (this run) |
