#!/usr/bin/env bash
set -euo pipefail

image="${1:?usage: check-image.sh <image> <api-url> <version>}"
apiUrl="${2:?usage: check-image.sh <image> <api-url> <version>}"
version="${3:?usage: check-image.sh <image> <api-url> <version>}"
container="mimic-front-check-$$"
port="${CHECK_PORT:-8080}"

cleanup() { docker rm -f "$container" >/dev/null 2>&1 || true; }
trap cleanup EXIT

docker run -d --name "$container" -p "$port:8080" "$image" >/dev/null

curl --retry 30 --retry-delay 1 --retry-all-errors --fail-with-body -s -o /dev/null "http://localhost:$port/"

status=$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:$port/join")
if [[ "$status" != "200" ]]; then
  echo "Le fallback SPA répond $status sur /join au lieu de 200" >&2
  exit 1
fi

status=$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:$port/assets/inexistant.js")
if [[ "$status" != "404" ]]; then
  echo "Un asset inexistant répond $status au lieu de 404" >&2
  exit 1
fi

for path in / /join /version.json /assets/inexistant.js; do
  if ! curl -s -D - -o /dev/null "http://localhost:$port$path" | grep -qi "^content-security-policy:.*frame-ancestors 'none'"; then
    echo "$path ne renvoie pas la protection frame-ancestors" >&2
    exit 1
  fi
done

body=$(curl -s "http://localhost:$port/version.json")
if [[ "$body" != "{\"version\":\"$version\"}" ]]; then
  echo "/version.json renvoie $body au lieu de la version $version" >&2
  exit 1
fi

if ! docker exec "$container" grep -rqF "$apiUrl" /usr/share/nginx/html/assets; then
  echo "VITE_API_URL ($apiUrl) est absente du build" >&2
  exit 1
fi
