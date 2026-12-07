#!/usr/bin/env bash
# The live-site check, in one place so both workflows run exactly the same test.
# Usage: scripts/live-check.sh [base-url]
# Writes failed=true|false and detail=... to $GITHUB_OUTPUT when it is set.
set -eu

base="${1:-${INPUT_BASE:-https://atlas19-qena.github.io}}"
fail=""

code="$(curl -sS -o /tmp/root.html -w '%{http_code}' "$base/")" || code=000
echo "GET $base/ -> $code"
[ "$code" = "200" ] || fail="$fail the site root answered $code;"

size="$(wc -c < /tmp/root.html)"
title="$(grep -o '<title>[^<]*' /tmp/root.html | head -1 | sed 's/<title>//')"
echo "root size=$size title=$title"
case "$title" in
  *"ATLAS 19"*) ;;
  *) fail="$fail the entry page is not the app (title: $title);" ;;
esac
[ "$size" -ge 20000 ] || fail="$fail the entry page is only $size bytes, which is the repo page;"
grep -q 'jack-site.js?v=' /tmp/root.html || fail="$fail the entry page does not load jack-site.js;"

# every local script and stylesheet the entry page names, minified or not
assets="$(grep -oE '[A-Za-z0-9_.-]+\.(js|css)' /tmp/root.html | sort -u | tr '\n' ' ')"
for p in index.html ask-app.js jack-site.js 4-1-3-2-1-app-y39a.js 3-style.css $assets; do
  c="$(curl -sS -o /dev/null -w '%{http_code}' "$base/$p")" || c=000
  echo "GET $base/$p -> $c"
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
