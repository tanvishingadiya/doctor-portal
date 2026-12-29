# Security Scripts Toolkit

Malware-defense tooling created after the **Sep-2025 "Vite drainer" supply-chain incident**, in which an attacker with a compromised token force-pushed forged commits containing an obfuscated crypto-stealer (`_0x`-obfuscated JS, `eval()`, detached `node` spawn, ETH RPC draining) into many branches and repos. The dropper lived in a committed `.vscode/tasks.json` with `"runOn": "folderOpen"` that executed a fake font file (`public/fonts/fa-solid-400.woff2`) via `node` as soon as anyone opened the project in VS Code.

## Why each script is used

### `scan-malware.sh` — malware scanner (the core defense)
Scans a working tree or git object range for known attacker signatures:
- Obfuscated-JS markers (`_0x` hex identifiers, `eval(` payloads)
- The drainer's campaign marker (`global.i="A10-*22340"`), C2 endpoints (`0x/ls`), `ETH_RPC_URL` / `eth_getBlo`
- Leaked credentials (GitHub PATs, Firebase keys, AWS keys)
- **Attacker dropper locations**: any tracked `.vscode/` file, `"runOn": "folderOpen"` tasks, and `node ./public/fonts/fa-solid-400.woff2` executions

Modes:
```bash
bash scripts/scan-malware.sh --tree                 # scan working tree of this repo
bash scripts/scan-malware.sh --git                  # scan ALL git history (all refs)
bash scripts/scan-malware.sh --range OLD..NEW       # scan only new commits in a range
bash scripts/scan-malware.sh --path /some/dir       # scan any directory
bash scripts/scan-malware.sh --list                 # print all signatures
```
Exit code `1` = FAIL (signatures found) — this is what makes the pre-push hook able to block pushes.

### `install-hooks.sh` / `install-hooks.js` — hook installer
Wires `scan-malware.sh` into git's `pre-push` and `pre-commit` hooks so that:
- **pre-commit**: scans staged files before a commit is created
- **pre-push**: scans (a) the working tree and (b) every new commit in the push range (`OLD..NEW`) before it leaves the machine — this is what blocks infected history from ever reaching GitHub

Run once per clone:
```bash
bash scripts/install-hooks.sh
```

### `purge-attacker-files.sh` / `purge-two-repos.sh` — incident-response history purge
**One-time incident tools — use only when cleaning a known infection.** They rewrite git history with `git filter-branch --index-filter "git rm -r --cached --ignore-unmatch .vscode ..."` to physically remove attacker files (`.vscode/`, fake fonts) from every commit in every branch, then force-push the rewritten branches. Used during the Sep-2025 cleanup across all org repos. Always create bundle backups first (`git bundle create --all`) — rewriting history invalidates every existing clone.

### `sync-backups.sh` / `prune-backup-branches.sh` — backup remote sync
Used to force-push clean local branches to the `DipeshMajithiaParam/*` backup remotes and delete stale remote-only branches after history rewrites (local was the source of truth). Kept for reference if backup remotes drift again.

## Rules for developers
1. **Never commit** `.vscode/`, editor configs, or anything from `public/fonts/fa-*` that you didn't verify.
2. If a push is blocked by the hook — **stop and investigate**; do not use `--no-verify` unless you have personally verified the flagged content is safe.
3. If you see `[ahead 1, behind 1]` on a branch with identical commit messages — that is the forged-commit attack pattern. Do not pull. Ping security.
4. After cloning any repo, run `bash scripts/install-hooks.sh`.
