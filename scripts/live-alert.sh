#!/usr/bin/env bash
# Open, update or close the one alert issue for the live site, so the alert always
# lands somewhere a person reads: GitHub emails the repo owner about the issue.
# Usage: scripts/live-alert.sh fail <detail>   |   scripts/live-alert.sh ok
set -eu

mode="${1:-}"
detail="${2:-}"
title="Live site check failed"
api="https://api.github.com/repos/${REPO:?REPO must be set}/issues"
hdr_auth="Authorization: Bearer ${GH_TOKEN:?GH_TOKEN must be set}"
hdr_accept='Accept: application/vnd.github+json'

if [ "$mode" = "fail" ]; then
  body="The live check failed at $(date -u '+%Y-%m-%d %H:%M UTC').$detail Run: ${GITHUB_SERVER_URL}/${REPO}/actions/runs/${GITHUB_RUN_ID}"
  existing="$(curl -sS -H "$hdr_auth" -H "$hdr_accept" "$api?state=open&labels=live-site" \
    | jq -r --arg t "$title" '[.[] | select(.title==$t)][0].number // empty')"
  if [ -n "$existing" ]; then
    curl -sS -o /dev/null -w "comment -> %{http_code}\n" -X POST -H "$hdr_auth" -H "$hdr_accept" \
      "$api/$existing/comments" -d "$(jq -n --arg b "$body" '{body:$b}')"
  else
    curl -sS -o /dev/null -w "create issue -> %{http_code}\n" -X POST -H "$hdr_auth" -H "$hdr_accept" \
      "$api" -d "$(jq -n --arg t "$title" --arg b "$body" '{title:$t, body:$b, labels:["live-site"]}')"
  fi
  echo "the alert is the issue titled '$title', which GitHub emails to the repo owner"
  exit 0
fi

nums="$(curl -sS -H "$hdr_auth" -H "$hdr_accept" "$api?state=open&labels=live-site" \
  | jq -r --arg t "$title" '.[] | select(.title==$t) | .number')"
for n in $nums; do
  curl -sS -o /dev/null -w "comment -> %{http_code}\n" -X POST -H "$hdr_auth" -H "$hdr_accept" \
    "$api/$n/comments" -d "$(jq -n --arg b "The live check passed again at $(date -u '+%Y-%m-%d %H:%M UTC'). Run: ${GITHUB_SERVER_URL}/${REPO}/actions/runs/${GITHUB_RUN_ID}" '{body:$b}')"
  curl -sS -o /dev/null -w "close #$n -> %{http_code}\n" -X PATCH -H "$hdr_auth" -H "$hdr_accept" \
    "$api/$n" -d '{"state":"closed"}'
done
echo "closed any open alert issue"
