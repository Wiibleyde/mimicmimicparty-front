#!/usr/bin/env bash
set -euo pipefail

usage="usage: smoke-test.sh <url> <version> <timeout-seconds>"
url="${1:?$usage}"
version="${2:?$usage}"
timeoutSeconds="${3:?$usage}"
url="${url%/}"
expected="{\"version\":\"$version\"}"
deadline=$((SECONDS + timeoutSeconds))

while true; do
  body=$(curl -fsS --max-time 10 "$url/version.json" 2>/dev/null || true)
  if [[ "$body" == "$expected" ]]; then
    break
  fi
  if ((SECONDS >= deadline)); then
    echo "La version $version n'est pas en ligne après ${timeoutSeconds}s (reçu : ${body:-aucune réponse})" >&2
    exit 1
  fi
  sleep "${SMOKE_INTERVAL:-10}"
done

for path in / /join; do
  status=$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 "$url$path" || true)
  if [[ "$status" != "200" ]]; then
    echo "$url$path répond $status au lieu de 200" >&2
    exit 1
  fi
done

echo "Version $version en ligne sur $url"
