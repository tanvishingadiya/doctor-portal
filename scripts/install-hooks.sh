#!/usr/bin/env bash
#
# install-hooks.sh — installs the malware-scanning git hooks for this repo.
#
# Two install strategies:
#   1. (default) Symlink .githooks/pre-commit and .githooks/pre-push into
#      .git/hooks/. Each created hook is verified to be a valid executable
#      symlink; any failure aborts immediately with a non-zero exit.
#   2. --core-hooks-path  Run `git config core.hooksPath .githooks` instead.
#      No symlinks are created, which is the reliable option on Windows where
#      symlink creation may require Developer Mode / elevated permissions.
#
# Usage:
#   ./scripts/install-hooks.sh
#   ./scripts/install-hooks.sh --core-hooks-path
#
# Strict mode: fail fast on any error, unset variable, or failing pipeline
# member so a partial/failed install is never reported as success.

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
HOOKS_SRC="$REPO_ROOT/.githooks"
HOOKS_DST="$REPO_ROOT/.git/hooks"
HOOKS=(pre-commit pre-push)

fail() {
  echo "error: $*" >&2
  exit 1
}

install_symlinks() {
  [ -d "$HOOKS_DST" ] || fail "no .git/hooks directory (are you inside the repo?)."
  [ -d "$HOOKS_SRC" ] || fail "hooks source dir not found: $HOOKS_SRC"

  local installed=0 hook src dst
  for hook in "${HOOKS[@]}"; do
    src="$HOOKS_SRC/$hook"
    dst="$HOOKS_DST/$hook"
    if [ ! -f "$src" ]; then
      echo "skip: $src not found" >&2
      continue
    fi
    chmod +x "$src"
    if [ -e "$dst" ] && [ ! -L "$dst" ]; then
      cp "$dst" "$dst.bak.$(date +%Y%m%d%H%M%S)" 2>/dev/null || true
      echo "backed up existing $dst"
    fi
    # Fail hard if the symlink cannot be created (e.g. no permission, or a
    # broken link target). `ln -sf` returning non-zero aborts via set -e.
    ln -sf "$src" "$dst" || fail "failed to create symlink $dst -> $src"
    chmod +x "$dst" 2>/dev/null || true

    # Validate: must be a symlink pointing at our source and be executable.
    if [ ! -L "$dst" ]; then
      fail "hook $dst is not a symlink (install failed)"
    fi
    if [ "$(readlink "$dst")" != "$src" ]; then
      fail "hook $dst does not point to $src (got: $(readlink "$dst"))"
    fi
    if [ ! -x "$dst" ]; then
      fail "hook $dst is not executable"
    fi

    echo "installed: $dst -> $src"
    installed=$((installed + 1))
  done

  if [ "$installed" -eq 0 ]; then
    fail "no hooks were installed (expected: ${HOOKS[*]})"
  fi
}

install_core_hooks_path() {
  # Windows-friendly: no symlinks, just point Git at the versioned hooks dir.
  # Config is per-clone, so run this once per fresh checkout.
  [ -d "$HOOKS_SRC" ] || fail "hooks source dir not found: $HOOKS_SRC"
  local hook missing=0
  for hook in "${HOOKS[@]}"; do
    [ -f "$HOOKS_SRC/$hook" ] || { echo "missing: $HOOKS_SRC/$hook" >&2; missing=1; }
  done
  [ "$missing" -eq 0 ] || fail "aborting: required hooks missing (see above)"

  git config core.hooksPath .githooks || fail "git config core.hooksPath failed"
  local actual
  actual="$(git config --get core.hooksPath)"
  [ "$actual" = ".githooks" ] || fail "core.hooksPath not set correctly (got: $actual)"

  # Verify Git actually resolves the hooks as executable.
  for hook in "${HOOKS[@]}"; do
    if [ ! -x "$HOOKS_SRC/$hook" ]; then
      fail "hook $HOOKS_SRC/$hook is not executable"
    fi
  done
  echo "installed via core.hooksPath: .githooks (hooks: ${HOOKS[*]})"
}

case "${1:-}" in
  --core-hooks-path)
    install_core_hooks_path
    ;;
  "")
    install_symlinks
    ;;
  *)
    fail "unknown argument: $1 (usage: ./scripts/install-hooks.sh [--core-hooks-path])"
    ;;
esac

echo ""
echo "Hooks installed. They will auto-scan for malware signatures before"
echo "every commit and push. To remove later:"
echo "  rm .git/hooks/pre-commit .git/hooks/pre-push"
echo "  (or: git config --unset core.hooksPath)"
