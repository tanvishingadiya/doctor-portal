#!/usr/bin/env node
/*
 * install-hooks.js — cross-platform git-hook installer (Windows / macOS / Linux).
 *
 * WHY THIS FILE EXISTS
 *   Git hooks are per-checkout: they are NOT inherited by `git clone` or
 *   `git pull`. Every developer must activate them once per fresh clone, and
 *   re-activate after a re-clone. Automating that with npm lifecycle scripts
 *   (`postinstall`, run on every `npm install`) means a fresh `npm install`
 *   always re-arms the malware hooks — no manual step, no "developer forgot"
 *   gap, and no difference between Windows and macOS/Linux.
 *
 *   The bash installer (scripts/install-hooks.sh) has two modes: symlink
 *   (default) and `--core-hooks-path`. On Windows, creating symlinks requires
 *   Developer Mode / elevated privileges, so this Node script always uses the
 *   symlink-free `git config core.hooksPath .githooks` approach. It runs
 *   anywhere Node is installed (and Node is required by this repo anyway).
 *
 * USAGE
 *   node scripts/install-hooks.js
 */
'use strict';

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Resolve the repo root from git itself so the script works no matter which
// subdirectory invokes it (e.g. `node ../scripts/install-hooks.js` run from a
// frontend/ dir during `npm install`), on any OS.
function findRepoRoot() {
    try {
        const top = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
        if (top) return top;
    } catch (e) {
        /* not in a git repo — fall back to path-based guess below */
    }
    // Fallback: this script normally lives at <repo>/scripts/install-hooks.js.
    return path.resolve(__dirname, '..');
}

const REPO_ROOT = findRepoRoot();
const HOOKS_SRC = path.join(REPO_ROOT, '.githooks');
const HOOKS = ['pre-commit', 'pre-push'];

function fail(msg) {
    console.error(`[install-hooks] error: ${msg}`);
    process.exit(1);
}

function git(...args) {
    return execFileSync('git', args, { cwd: REPO_ROOT, encoding: 'utf8' }).trim();
}

// 1. The versioned hooks must actually exist before we point Git at them.
for (const hook of HOOKS) {
    if (!fs.existsSync(path.join(HOOKS_SRC, hook))) {
        fail(`missing hook source: .githooks/${hook}`);
    }
}

// 2. Point Git at the versioned hooks directory (no symlinks -> Windows-safe).
try {
    git('config', 'core.hooksPath', '.githooks');
} catch (e) {
    fail(`git config core.hooksPath failed: ${e.message}`);
}

// 3. Verify the setting actually stuck.
const actual = git('config', '--get', 'core.hooksPath');
if (actual !== '.githooks') {
    fail(`core.hooksPath not set correctly (got: ${JSON.stringify(actual)})`);
}

// 4. Sanity check: hook sources must be present and non-empty.
for (const hook of HOOKS) {
    const src = path.join(HOOKS_SRC, hook);
    const st = fs.statSync(src);
    if (st.size === 0) {
        fail(`hook source is empty: .githooks/${hook}`);
    }
}

console.log(`[install-hooks] hooks active via core.hooksPath -> .githooks (${HOOKS.join(', ')})`);
console.log('[install-hooks] malware scanning will run on every commit and push.');
