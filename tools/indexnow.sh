#!/usr/bin/env bash
# IndexNow ping for golfcalculators.com (v22 §3). PO-run after a production publish; NOT part of the build or CI.
#
# Usage (from the repo root):
#   tools/indexnow.sh [--dry-run] URL [URL ...]       ping these URLs (absolute https://golfcalculators.com/... or site paths like /skins)
#   tools/indexnow.sh [--dry-run] --changed REF       ping the canonical URL of every page (*.html) changed between REF and HEAD
#
# --dry-run prints the JSON body and the endpoint and sends nothing. Without it, the body is POSTed once to
# https://api.indexnow.org/indexnow (expect HTTP 200 or 202; 403 = key not live yet, 422 = URL not on this host).
# Only run it after the key file https://golfcalculators.com/<key>.txt is live on production (it ships in the release).
# The key is the name of the single 32-hex-character .txt file at the repo root; the file holds exactly the key.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
HOST="golfcalculators.com"
ENDPOINT="https://api.indexnow.org/indexnow"
KEYFILE="$(cd "$ROOT" && ls | grep -E '^[0-9a-f]{32}\.txt$' | head -1 || true)"
[ -n "$KEYFILE" ] || { echo "indexnow: no <32-hex>.txt key file at the repo root" >&2; exit 2; }
KEY="${KEYFILE%.txt}"
[ "$(cat "$ROOT/$KEYFILE")" = "$KEY" ] || { echo "indexnow: $KEYFILE does not contain exactly its key" >&2; exit 2; }
DRY=0; URLS=()
while [ $# -gt 0 ]; do
  case "$1" in
    --dry-run) DRY=1 ;;
    --changed) shift; REF="${1:?--changed needs a git ref}"
      while IFS= read -r f; do
        case "$f" in */*) continue ;; esac                                  # root pages only
        [ -f "$ROOT/$f" ] || continue
        grep -qiE '<meta name="robots" content="[^"]*noindex' "$ROOT/$f" && continue  # noindex pages (feedback, 404) are not pinged
        if [ "$f" = "index.html" ]; then URLS+=("https://$HOST/"); else URLS+=("https://$HOST/${f%.html}"); fi
      done < <(git -C "$ROOT" diff --name-only "$REF" HEAD -- '*.html') ;;
    -h|--help) sed -n '2,12p' "$0"; exit 0 ;;
    /*) URLS+=("https://$HOST$1") ;;
    https://$HOST/*|https://$HOST) URLS+=("$1") ;;
    *) echo "indexnow: not a $HOST URL: $1" >&2; exit 2 ;;
  esac
  shift
done
[ ${#URLS[@]} -gt 0 ] || { echo "indexnow: no URLs (pass URLs or --changed REF)" >&2; exit 2; }
[ ${#URLS[@]} -le 10000 ] || { echo "indexnow: at most 10,000 URLs per request" >&2; exit 2; }
BODY="$(node -e 'const [h,k,...u]=process.argv.slice(1);process.stdout.write(JSON.stringify({host:h,key:k,keyLocation:"https://"+h+"/"+k+".txt",urlList:[...new Set(u)]}))' "$HOST" "$KEY" "${URLS[@]}")"
if [ $DRY -eq 1 ]; then echo "POST $ENDPOINT (dry run: nothing sent)"; echo "$BODY"; exit 0; fi
code="$(curl -sS -o /dev/stderr -w '%{http_code}' -X POST "$ENDPOINT" -H 'Content-Type: application/json; charset=utf-8' --data "$BODY")"
echo "indexnow: HTTP $code for ${#URLS[@]} URL(s)"
case "$code" in 200|202) exit 0 ;; *) exit 1 ;; esac
