#!/usr/bin/env bash
# Films What's new scenes with the Stageshow rehearsal gate, one at a time.
#   film-scenes.sh [port] [scene id ...]        (run from the project root)
# With no ids it films every scene in $SCENES_DIR (default src/components/whats-new/scenes). Needs
# the dev server running and `npm install` done once in this skill's stageshow/ folder. Contact sheets
# go to $OUT_DIR (default .context/scenes).
set -euo pipefail

ROOT="$(pwd)"
PORT="${1:-${CONDUCTOR_PORT:-5173}}"
shift || true
SCENES_DIR="${SCENES_DIR:-src/components/whats-new/scenes}"
OUT="$ROOT/${OUT_DIR:-.context/scenes}"
mkdir -p "$OUT"

SKILL=""
for candidate in "$(dirname "$0")/../stageshow" "$(dirname "$0")/../../stageshow" "$ROOT/.claude/skills/stageshow" "$ROOT/.agents/skills/stageshow" "$HOME/.claude/skills/stageshow" "$HOME/.agents/skills/stageshow"; do
  if [ -f "$candidate/scripts/film.mjs" ]; then SKILL="$(cd "$candidate" && pwd)"; break; fi
done
if [ -z "$SKILL" ]; then
  echo "stageshow is missing: reinstall with npx skills add joydeeproni/skills --skill visual-changelog" >&2
  exit 2
fi

if [ ! -d "$SKILL/node_modules" ]; then
  echo "Run 'npm install' in $SKILL first." >&2
  exit 2
fi

ids=("$@")
if [ ${#ids[@]} -eq 0 ]; then
  for dir in "$ROOT/$SCENES_DIR"/*/; do ids+=("$(basename "$dir")"); done
fi

failed=()
for id in "${ids[@]}"; do
  echo "── $id"
  # film exits non-zero for an inconclusive sampling run too, so the gate's own verdict decides.
  log="$(cd "$SKILL" && node scripts/film.mjs "http://localhost:$PORT/?release-bento&scene=$id" \
    --select '#scene' --gate --every 400 --count 30 --out "$OUT/$id-loop.png" 2>&1 || true)"
  printf '%s\n' "$log" | tail -3
  grep -q '^rehearsal passed' <<< "$log" || failed+=("$id")
done

if [ ${#failed[@]} -gt 0 ]; then
  echo "Rehearsal failed: ${failed[*]}" >&2
  exit 1
fi
echo "Every scene passed the rehearsal gate."
