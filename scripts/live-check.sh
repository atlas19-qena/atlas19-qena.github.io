#!/usr/bin/env bash
# The live-site check, in one place so both workflows run exactly the same test.
# Usage: scripts/live-check.sh [base-url]
# Writes failed=true|false and detail=... to $GITHUB_OUTPUT when it is set.
set -eu

base="${1:-${INPUT_BASE:-https://atlas19-qena.github.io}}"
fail=""

# GitHub Pages answers 503 for a moment while it publishes a deploy, so a single
# answer is not evidence: try again a few times before calling it broken.
get() { # get <url> <out-file>
  local url="$1" out="$2" code=000 i=1
  while [ "$i" -le 6 ]; do
    code="$(curl -sS -o "$out" -w '%{http_code}' "$url")" || code=000
    [ "$code" = "200" ] && break
    echo "GET $url -> $code (attempt $i), waiting"
    sleep 10
    i=$((i + 1))
  done
  echo "GET $url -> $code"
  printf '%s' "$code"
}

code="$(get "$base/" /tmp/root.html | tail -1)"
[ "$code" = "200" ] || fail="$fail the site root answered $code;"

size="$(wc -c < /tmp/root.html)"
title="$(grep -o '<title>[^<]*' /tmp/root.html | head -1 | sed 's/<title>//')"
echo "root size=$size title=$title"
case "$title" in
  *[Aa][Tt][Ll][Aa][Ss]" 19"*) ;;
  *) fail="$fail the entry page is not the app (title: $title);" ;;
esac
[ "$size" -ge 20000 ] || fail="$fail the entry page is only $size bytes, which is the repo page;"
grep -q 'jack-site.js?v=' /tmp/root.html || fail="$fail the entry page does not load jack-site.js;"

# every local script and stylesheet the entry page names, minified or not
assets="$(grep -oE '[A-Za-z0-9_.-]+\.(js|css)' /tmp/root.html | sort -u | tr '\n' ' ')"
for p in index.html ask-app.js jack-site.js 4-1-3-2-1-app-y39a.js 3-style.css $assets; do
  c="$(get "$base/$p" /dev/null | tail -1)"
  [ "$c" = "200" ] || fail="$fail $p answered $c;"
done

if [ -n "$fail" ]; then
  echo "::error::live site check failed:$fail"
  [ -n "${GITHUB_OUTPUT:-}" ] && { echo "failed=true" >> "$GITHUB_OUTPUT"; echo "detail=$fail" >> "$GITHUB_OUTPUT"; }
  exit 1
fi
echo "the live site answers and serves the app"
[ -n "${GITHUB_OUTPUT:-}" ] && echo "failed=false" >> "$GITHUB_OUTPUT"
exit 0
