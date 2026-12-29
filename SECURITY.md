# Security Policy

This document is the org-wide baseline for keeping this and all NishaPCSI
repositories free of supply-chain / account-takeover malware (such as the
"vite drainer" crypto stealer that hit the org's repos via commit `f60b04c`,
which force-pushed a poisoned commit onto every branch of affected repos).

It has two parts:

1. **Prevention** — what to enable so a similar attack cannot recur.
2. **Incident runbook** — what to do if a repo looks compromised again.

The detection signatures referenced here live in one place and are kept in
sync across the repo: [`scripts/scan-malware.sh`](scripts/scan-malware.sh).

---

## 1. Prevention

### 1.1 Layered defense (do all of these)

| Layer | Where | What it does |
|-------|-------|--------------|
| Pre-commit hook | `.githooks/pre-commit` | Blocks a commit if the working tree contains a signature. |
| Pre-push hook | `.githooks/pre-push` | Blocks a push if the *new* commits contain a signature. |
| CI scan | `.github/workflows/security-scan.yml` | Server-side scan on every push/PR — backstop even if hooks are bypassed. |
| Branch protection | GitHub repo settings | Prevents force-push and un-reviewed merges to critical branches. |

### 1.2 Install the local hooks (every developer)

```bash
./scripts/install-hooks.sh
```

This symlinks `.githooks/pre-commit` and `.githooks/pre-push` into `.git/hooks/`.
Hooks scan the working tree and every object being pushed against the known
malware/secret signatures and exit non-zero (blocking) on any match.

### 1.3 GitHub repository settings (do this on the web)

For **every** repo in the org, protect `main`, `prod`, `uat` and other release
branches:

- **Settings → Branches → Add branch protection rule** for each protected branch:
  - ☑ Require a pull request before merging (at least 1 approval).
  - ☑ **Block force pushes** to matching branches.
  - ☑ Require status checks to pass — add the **Security Scan** workflow check
    as a required status check so a push cannot merge without passing.
  - ☑ Require branches to be up to date before merging.
- **Settings → Actions → General → Workflow permissions:** read-only by default.
- Turn on **dependency alerts / Dependabot** (Settings → Code security).

> The `f60b04c` attack worked because an attacker with a compromised token was
> able to **force-push a single malicious commit to every branch**. Blocking
> force-push to protected branches + required status checks directly prevents
> that exact pattern.

### 1.4 Credential & account hygiene (critical)

The attack almost certainly came from a leaked token or compromised account.

- **Rotate every Personal Access Token (PAT)** and deploy key that had access to
  any NishaPCSI repo, especially anything created before the incident date.
  Revoke fine-grained tokens you cannot identify. (This also revokes whatever
  the attacker used.)
- **Enable 2FA / TOTP** on every GitHub account in the org (org setting:
  enforce it).
- **Remove stale collaborators** and audit the member list in
  Settings → Manage access / People.
- **Never commit secrets.** `.env` and other secret files must stay out of git
  (`.gitignore`). The CI scan also flags leaked private keys and `ghp_`/`github_pat_`
  tokens and will block them.
- If you see a branch or commit you did not create (e.g. an oddly-named branch
  like the attacker's `ritu-new`), treat it as an incident and follow the runbook.

### 1.5 Adding a new repo

- Run the incident runbook below (or at least `scan-malware.sh --git` and
  `--tree`) before trusting it.
- Add the same hooks, workflow and branch protection listed above.
- Copy this `SECURITY.md` (update repo-specific links).
- Onboarded repos: `psp_mobile_app`, `jai_web_application`, `jaiapp`,
  `Pronunci-mobileapp-main`, and **`patient_support_program`** (this repo).
- This repo's **source of truth is the `latest_code` branch**: the 8-file
  prevention suite is committed there, hooks are installed + runtime-validated,
  and its full history scans PASS (both `vite.config.js` blobs verified clean).
- ⚠️ **Remote cleanup still pending:** at the time of writing, `origin/main` and
  the other ~49 `origin/*` branches still point at the poisoned commit
  `1b30504`. They must be force-pushed to a clean ancestor or deleted. The CI
  scan + branch protection on `latest_code` prevent the attacker's
  force-push pattern from recurring there.

---

## 2. Incident runbook (how this incident was cleaned)

Use this whenever a repo may be compromised. **Everything below is safe: it
fetches but never merges, and only ever reads/restores git objects. No code from
the remote is executed.**

### Step 0 — Preserve evidence (never delete yet)

```bash
cd <repo>
git bundle create ../<REPO>-forensics.bundle --all
# Or, for just the malicious tip:
git bundle create ../<REPO>-forensics-malicious.bundle origin/<branch>
sha256sum ../<REPO>-forensics*.bundle   # record hashes for evidence
```

Bundles are non-executable archives — safe to keep. (Forensics bundles are
git-ignored via `*-forensics-*.bundle`.)

### Step 1 — Clone a fresh working copy (do not `git pull` the suspect remote)

```bash
git clone --no-checkout <remote-url> work-copy
cd work-copy
```

Cloning does not run any code. Never merge/pull from a branch you suspect —
that is how malware enters the working tree.

### Step 2 — Inspect what the remote contains (read-only)

```bash
git ls-remote origin                       # list all remote refs + SHAs
git log --all --oneline --decorate --graph # look for one commit on every branch
```

Attack signature: **all branches pointing at the same single commit**
(force-pushed), or branches with odd names.

### Step 3 — Scan for signatures

```bash
# working tree
bash scripts/scan-malware.sh --tree
# every reachable blob across all refs/history
bash scripts/scan-malware.sh --git
# a specific range
bash scripts/scan-malware.sh --range <old>..<new>
```

Known signatures in the signatures table: Ethereum-RPC drainer calls
(`eth_getBlockByNumber`, `eth_getBlo`), exfiltration headers (`x-payload-`,
`x-payload-b64`), attacker wallet `0xa322e5f3d311d3080e6f0121063e9adc2490ef1a`,
C2 endpoints (`0x/ls`, `0x/cls`), campaign markers (`A10-`), hidden-process
spawns (`child_proc`, `detached`, `windowsHide`), gzip/brotli helpers
(`createGunz`, `createBrot`), and the obfuscation variables (`_0x354116`,
`_0x7fec65`, `_0x55377a`).

To list them: `bash scripts/scan-malware.sh --list`.

### Step 4 — Identify the last clean commit per branch

Look for a commit on each branch that predates the attack and whose files
scan clean. Confirm it is clean with `git grep` on that commit.

### Step 5 — Restore each branch to the clean tip (safe overwrite)

```bash
# Refuses to run if the remote changed concurrently:
git push --force-with-lease=origin/<branch>:<malicious-sha> \
    origin <clean-sha>:refs/heads/<branch>
```

### Step 6 — Delete attacker-created branches

```bash
git push origin --delete <attacker-branch>   # e.g. ritu-new
```

### Step 7 — Verify everything is clean

```bash
git ls-remote origin                          # all tips point at clean SHAs
bash scripts/scan-malware.sh --tree
bash scripts/scan-malware.sh --git
git rev-list --all | grep -q <malicious-sha>  # must print nothing
```

### Step 8 — Prevent recurrence

Apply §1.1–§1.4: hooks, CI scan, branch protection, credential rotation, 2FA.

---

## 3. Reporting

If you suspect a compromise in any NishaPCSI repo, stop pushing to it, follow
the runbook above, rotate tokens, and treat the incident as P1.
