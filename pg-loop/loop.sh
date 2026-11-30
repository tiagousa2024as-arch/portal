#!/usr/bin/env bash
# =============================================================================
#  Primeira Geração — v2 Engineering Loop for Cursor CLI
#  Runs each phase in pg-loop/phases/ through the Cursor agent, then enforces
#  quality gates (lint, typecheck, tests, build). A phase only advances when
#  the agent declares it complete AND every gate is green. Failures are fed
#  back to the agent on the next iteration.
#
#  Usage (from the repo root):
#    bash pg-loop/loop.sh                 # run all phases from the first not done
#    bash pg-loop/loop.sh --phase 03      # run only phase 03
#    bash pg-loop/loop.sh --from 04       # start at phase 04
#    bash pg-loop/loop.sh --max-iter 8    # max iterations per phase (default 6)
#    bash pg-loop/loop.sh --model gpt-5   # pick a model (see: agent --list-models)
#    bash pg-loop/loop.sh --polish 3      # after all phases, 3 polish rounds
#    bash pg-loop/loop.sh --dry-run       # print the prompts, call nothing
#    PG_E2E=1 bash pg-loop/loop.sh        # also run e2e gate (Playwright)
# =============================================================================
set -Eeuo pipefail

LOOP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_DIR="$(cd "$LOOP_DIR/.." && pwd)"
STATE_DIR="$LOOP_DIR/.state"
LOG_DIR="$LOOP_DIR/.logs"
PHASES_DIR="$LOOP_DIR/phases"
BRANCH="${PG_BRANCH:-pg-v2}"

MAX_ITER=6
ONLY_PHASE=""
FROM_PHASE=""
MODEL="${PG_MODEL:-}"
POLISH_ROUNDS=0
DRY_RUN=0
AGENT_TIMEOUT="${PG_AGENT_TIMEOUT:-2700}"   # 45 min per agent call
PROTECTED_REGEX='(^|/)\.env($|\.)|(^|/)\.vercel/|(^|/)supabase/\.temp/'

# ---------- pretty output -----------------------------------------------------
c_reset=$'\033[0m'; c_bold=$'\033[1m'; c_green=$'\033[32m'; c_red=$'\033[31m'
c_yellow=$'\033[33m'; c_blue=$'\033[34m'
say()  { printf '%s\n' "${c_blue}▸${c_reset} $*"; }
ok()   { printf '%s\n' "${c_green}✔${c_reset} $*"; }
warn() { printf '%s\n' "${c_yellow}⚠${c_reset} $*"; }
die()  { printf '%s\n' "${c_red}✖ $*${c_reset}" >&2; exit 1; }

# ---------- args --------------------------------------------------------------
while [[ $# -gt 0 ]]; do
  case "$1" in
    --phase)    ONLY_PHASE="$2"; shift 2 ;;
    --from)     FROM_PHASE="$2"; shift 2 ;;
    --max-iter) MAX_ITER="$2"; shift 2 ;;
    --model)    MODEL="$2"; shift 2 ;;
    --polish)   POLISH_ROUNDS="$2"; shift 2 ;;
    --dry-run)  DRY_RUN=1; shift ;;
    -h|--help)  sed -n '2,20p' "$0"; exit 0 ;;
    *) die "Unknown option: $1" ;;
  esac
done

cd "$REPO_DIR"
mkdir -p "$STATE_DIR" "$LOG_DIR"

# ---------- preflight ---------------------------------------------------------
AGENT_BIN=""
if command -v agent >/dev/null 2>&1; then AGENT_BIN="agent"
elif command -v cursor-agent >/dev/null 2>&1; then AGENT_BIN="cursor-agent"
fi
if [[ $DRY_RUN -eq 0 && -z "$AGENT_BIN" ]]; then
  die "Cursor CLI not found. Install: curl https://cursor.com/install -fsS | bash  — then: agent login"
fi

[[ -f package.json ]] || die "Run from the Primeira Geração repo root (package.json not found)."
git rev-parse --is-inside-work-tree >/dev/null 2>&1 || die "This folder is not a git repo. Run: git init && git add -A && git commit -m 'baseline'"

if [[ $DRY_RUN -eq 0 ]]; then
  if [[ -n "$(git status --porcelain --untracked-files=no)" ]]; then
    die "Working tree has uncommitted changes. Commit or stash them first, so every loop step is reversible."
  fi
  untracked="$(git status --porcelain | awk '$1=="??"{print $2}' | grep -vE '^(pg-loop/|\.cursor/rules/primeira-geracao-v2\.mdc$|tsconfig\.tsbuildinfo$)' || true)"
  if [[ -n "$untracked" ]]; then
    warn "Untracked files that the loop would commit (add them to .gitignore if they are private):"
    echo "$untracked"
    die "Stopping so nothing private gets committed. Commit or gitignore the files above, then rerun."
  fi
  current_branch="$(git rev-parse --abbrev-ref HEAD)"
  if [[ "$current_branch" != "$BRANCH" ]]; then
    if git show-ref --verify --quiet "refs/heads/$BRANCH"; then git checkout -q "$BRANCH"
    else git checkout -q -b "$BRANCH"; fi
    ok "On branch $BRANCH (main stays untouched)"
  fi
  git tag -f "pg-v2-baseline" >/dev/null 2>&1 || true
fi

# install the always-on Cursor rule (not in dry-run: it must leave the repo untouched)
[[ $DRY_RUN -eq 0 ]] && mkdir -p .cursor/rules
if [[ $DRY_RUN -eq 0 ]]; then
  for r in "$LOOP_DIR"/cursor-rules/*.mdc; do
    [[ -f ".cursor/rules/$(basename "$r")" ]] || cp "$r" .cursor/rules/
  done
fi

# package manager
PM="npm"
[[ -f pnpm-lock.yaml ]] && PM="pnpm"
[[ -f yarn.lock ]] && PM="yarn"
[[ -f bun.lockb || -f bun.lock ]] && PM="bun"

has_script() { node -e "const s=require('./package.json').scripts||{};process.exit(s['$1']?0:1)" 2>/dev/null; }
run_script() { if [[ "$PM" == "npm" ]]; then npm run -s "$1"; else "$PM" run "$1"; fi; }

TIMEOUT_BIN=""
command -v timeout  >/dev/null 2>&1 && TIMEOUT_BIN="timeout"
command -v gtimeout >/dev/null 2>&1 && TIMEOUT_BIN="gtimeout"

# ---------- gates -------------------------------------------------------------
run_gates() {
  local log="$1"; : > "$log"
  local failed=0
  local gates=(lint typecheck test build)
  [[ "${PG_E2E:-0}" == "1" ]] && gates+=(test:e2e)
  for g in "${gates[@]}"; do
    if has_script "$g"; then
      say "gate: $g"
      if run_script "$g" >>"$log" 2>&1; then ok "$g"
      else warn "$g failed"; echo "### GATE FAILED: $g" >>"$log"; failed=1; fi
    else
      echo "### GATE MISSING: $g (no \"$g\" script in package.json)" >>"$log"
      warn "gate $g missing (the agent must add it)"
      failed=1
    fi
  done
  return $failed
}

# revert any change to protected files (secrets, deploy state)
guard_protected() {
  local touched
  touched="$(git status --porcelain | awk '{print $2}' | grep -E "$PROTECTED_REGEX" || true)"
  if [[ -n "$touched" ]]; then
    warn "Agent touched protected files — reverting:"; echo "$touched"
    while read -r f; do
      [[ -z "$f" ]] && continue
      if git ls-files --error-unmatch "$f" >/dev/null 2>&1; then git checkout -- "$f"; else rm -rf -- "$f"; fi
    done <<< "$touched"
  fi
}

# ---------- prompt assembly ---------------------------------------------------
build_prompt() {
  local phase_file="$1" iter="$2" gate_log="$3"
  {
    cat "$LOOP_DIR/MASTER.md"; echo; echo "---"; echo
    cat "$LOOP_DIR/MARKET.md"; echo; echo "---"; echo
    [[ -f "$LOOP_DIR/REPO-FACTS.md" ]] && { cat "$LOOP_DIR/REPO-FACTS.md"; echo; echo "---"; echo; }
    echo "# CURRENT PHASE — iteration $iter of $MAX_ITER"; echo
    cat "$phase_file"; echo; echo "---"; echo
    echo "# PROGRESS SO FAR (pg-loop/PROGRESS.md)"; echo
    cat "$LOOP_DIR/PROGRESS.md" 2>/dev/null || echo "(empty)"
    if [[ -s "$gate_log" ]]; then
      echo; echo "---"; echo
      echo "# GATE FAILURES FROM THE PREVIOUS ITERATION — FIX THESE FIRST"
      echo '```'; tail -n 200 "$gate_log"; echo '```'
    fi
    echo; echo "---"; echo
    cat <<'EOF'
# END-OF-TURN CONTRACT (mandatory)
1. Update pg-loop/PROGRESS.md: what you did, what remains, decisions taken (with reason).
2. Never edit .env* files, never print secrets, never run deploy/push/publish commands.
3. Make `lint`, `typecheck`, `test` and `build` scripts exist and pass.
4. The LAST line of your answer must be exactly one of:
   PHASE_STATUS: COMPLETE      (every acceptance criterion of this phase is met and verified)
   PHASE_STATUS: CONTINUE      (more work needed in this phase)
   PHASE_STATUS: BLOCKED: <reason>   (needs a human decision or credential)
EOF
  }
}

# ---------- run one phase -----------------------------------------------------
run_phase() {
  local phase_file="$1"
  local id; id="$(basename "$phase_file" .md)"
  local done_flag="$STATE_DIR/$id.done"
  local gate_log="$LOG_DIR/$id.gates.log"
  : > "$gate_log"

  if [[ -f "$done_flag" && -z "$ONLY_PHASE" ]]; then ok "$id already done — skipping"; return 0; fi
  printf '\n%s\n' "${c_bold}═══ Phase $id ═══${c_reset}"

  local last_sig="" same_fail=0
  for ((iter=1; iter<=MAX_ITER; iter++)); do
    local out="$LOG_DIR/$id.iter$iter.out"
    local prompt; prompt="$(build_prompt "$phase_file" "$iter" "$gate_log")"

    if [[ $DRY_RUN -eq 1 ]]; then
      echo "$prompt" > "$LOG_DIR/$id.prompt.md"; ok "dry-run: prompt saved to $LOG_DIR/$id.prompt.md"; return 0
    fi

    say "iteration $iter/$MAX_ITER — calling Cursor agent"
    local cmd=("$AGENT_BIN" -p --force --trust --output-format text)
    [[ -n "$MODEL" ]] && cmd+=(--model "$MODEL")
    cmd+=("$prompt")
    set +e
    if [[ -n "$TIMEOUT_BIN" ]]; then "$TIMEOUT_BIN" "$AGENT_TIMEOUT" "${cmd[@]}" | tee "$out"
    else "${cmd[@]}" | tee "$out"; fi
    local rc=${PIPESTATUS[0]}
    set -e
    [[ $rc -ne 0 ]] && warn "agent exited with code $rc"

    guard_protected

    local status; status="$(grep -Eo 'PHASE_STATUS: (COMPLETE|CONTINUE|BLOCKED.*)' "$out" | tail -n1 || true)"
    say "agent says: ${status:-<no status>}"

    if [[ "$status" == PHASE_STATUS:\ BLOCKED* ]]; then
      git add -A && git commit -qm "pg-v2($id): wip before block (iter $iter)" || true
      die "Phase $id blocked → ${status#PHASE_STATUS: }. Resolve it, then rerun: bash pg-loop/loop.sh --phase ${id%%-*}"
    fi

    if run_gates "$gate_log"; then
      git add -A
      git commit -qm "pg-v2($id): iteration $iter — gates green" || true
      if [[ "$status" == "PHASE_STATUS: COMPLETE" ]]; then
        touch "$done_flag"; : > "$gate_log"
        git tag -f "pg-v2-$id" >/dev/null
        ok "Phase $id COMPLETE (tag pg-v2-$id)"; return 0
      fi
      : > "$gate_log"
    else
      # loop-breaker: same failure 3 times in a row → stop and ask a human
      local sig; sig="$(grep -E '^### GATE' "$gate_log" | sort | md5sum 2>/dev/null || grep -E '^### GATE' "$gate_log" | sort | cksum)"
      if [[ "$sig" == "$last_sig" ]]; then same_fail=$((same_fail+1)); else same_fail=1; last_sig="$sig"; fi
      if [[ $same_fail -ge 3 ]]; then
        die "Same gate failure 3x in phase $id. See $gate_log. Fix by hand or rerun with --phase ${id%%-*}."
      fi
      warn "gates red — feeding errors back to the agent"
    fi
  done
  die "Phase $id did not complete in $MAX_ITER iterations. Review $LOG_DIR and rerun: bash pg-loop/loop.sh --phase ${id%%-*}"
}

# ---------- main --------------------------------------------------------------
mapfile -t PHASES < <(find "$PHASES_DIR" -maxdepth 1 -name '[0-9][0-9]-*.md' | sort)
[[ ${#PHASES[@]} -gt 0 ]] || die "No phase files in $PHASES_DIR"

start=$(date +%s)
for p in "${PHASES[@]}"; do
  id="$(basename "$p" .md)"; num="${id%%-*}"
  [[ -n "$ONLY_PHASE" && "$num" != "$ONLY_PHASE" ]] && continue
  [[ -n "$FROM_PHASE" && "$num" < "$FROM_PHASE" ]] && continue
  run_phase "$p"
done

if [[ "$POLISH_ROUNDS" -gt 0 && -z "$ONLY_PHASE" ]]; then
  for ((r=1; r<=POLISH_ROUNDS; r++)); do
    rm -f "$STATE_DIR/99-polish.done"
    say "polish round $r/$POLISH_ROUNDS"
    run_phase "$LOOP_DIR/polish/99-polish.md"
  done
fi

mins=$(( ($(date +%s) - start) / 60 ))
ok "Loop finished in ${mins} min on branch $BRANCH. Review: git log --oneline pg-v2-baseline..HEAD"
echo "  Nothing was pushed or deployed. When happy: git push -u origin $BRANCH → open a PR → Vercel preview."
