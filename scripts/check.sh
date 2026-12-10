#!/usr/bin/env bash
# Projenin tek doğrulama paketi: yerelde ve CI'da aynı adımlar. Adımlar .claude/project.json'dan okunur
# (check_steps, check_db_steps, check_e2e_steps). Başarıda adım başına tek satır; hatada son 40 satır.
#
# Kullanım: bash scripts/check.sh [--db] [--full] [--only-db] [--only-e2e] [--stamp]
#   (seçeneksiz)  check_steps (typecheck, lint, birim…)
#   --db          + check_db_steps
#   --full        + check_db_steps + check_e2e_steps (faz kapanışı, yerel CI modu)
#   --only-db     yalnızca check_db_steps (CI veritabani işi)
#   --only-e2e    yalnızca check_e2e_steps (CI e2e işi; E2E_MODE=changed|full ortamdan okunur)
#   --stamp       başarıda bu commit'e GitHub "yerel-check" durumu yazar (CI_MODE=local için)
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1

STEP_GROUPS="check_steps" STAMP=0
for a in "$@"; do
  case "$a" in
    --db) STEP_GROUPS="check_steps check_db_steps" ;;
    --full) STEP_GROUPS="check_steps check_db_steps check_e2e_steps" ;;
    --only-db) STEP_GROUPS="check_db_steps" ;;
    --only-e2e) STEP_GROUPS="check_e2e_steps" ;;
    --stamp) STAMP=1 ;;
    -h|--help) sed -n '2,12p' "$0"; exit 0 ;;
    *) echo "Bilinmeyen seçenek: $a" >&2; exit 64 ;;
  esac
done

LOG_DIR="$(mktemp -d "${TMPDIR:-/tmp}/check.XXXXXX")"
trap 'rm -rf "$LOG_DIR"' EXIT
steps="$(python3 -I -c '
import json, sys
cfg = json.load(open(".claude/project.json", encoding="utf-8"))
for g in sys.argv[1:]:
    for name, cmd in (cfg.get(g) or {}).items():
        if cmd:
            print(f"{name}\t{cmd}")
' $STEP_GROUPS)"

[ -n "$steps" ] || { echo "UYARI: project.json'da adım yok ($STEP_GROUPS)"; exit 0; }
start=$SECONDS
while IFS=$'\t' read -r name cmd; do
  t=$SECONDS
  if bash -c "$cmd" >"$LOG_DIR/$name.log" 2>&1; then
    echo "OK   $name ($((SECONDS - t)) sn)"
  else
    echo "HATA $name ($((SECONDS - t)) sn) — son 40 satır:"
    tail -n 40 "$LOG_DIR/$name.log"
    exit 1
  fi
done <<<"$steps"
echo "TAMAM $((SECONDS - start)) sn"

if [ "$STAMP" = 1 ]; then
  sha="$(git rev-parse HEAD)"
  repo="$(gh repo view --json nameWithOwner --jq .nameWithOwner)"
  gh api "repos/$repo/statuses/$sha" -f state=success -f context=yerel-check \
    -f description="check.sh $STEP_GROUPS ($((SECONDS - start)) sn)" >/dev/null && echo "DAMGA yerel-check $sha"
fi
