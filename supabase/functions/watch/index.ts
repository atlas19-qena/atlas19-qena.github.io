// Always-on live watchdog for the ATLAS site.
// Same test as scripts/live-check.sh: the entry page is the app, and every js and css
// file it names answers 200. A 503 while Pages publishes is retried before it counts.
// Failure opens (or comments on) the "Live site check failed" issue, assigned to the
// repo owner so the alert is a notification and not just a page nobody opens. Recovery
// comments and closes it. Both carry the check time.
//
// Run by pg_cron every five minutes; a run with no problem sends nothing.
// The caller must send the shared key from watch_cfg in the x-watch-key header.
// Without it the function does no work and writes no row: the URL alone is not enough
// to spend quota or to open and close issues.

const BASE = Deno.env.get("WATCH_BASE") ?? "https://atlas19-qena.github.io";
const REPO = Deno.env.get("WATCH_REPO") ?? "atlas19-qena/atlas19-qena.github.io";
const OWNER = REPO.split("/")[0];
let GH = Deno.env.get("ALERT_GH_TOKEN") ?? "";
const SB_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SB_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const TITLE = "Live site check failed";

let KEY = "";
let ghStatus = 0;

async function get(url: string, tries = 6): Promise<{ code: number; body: string }> {
  let code = 0;
  let body = "";
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { "user-agent": "atlas-watch" }, cache: "no-store" });
      code = r.status;
      body = await r.text();
    } catch (_e) {
      code = 0;
      body = "";
    }
    if (code === 200) return { code, body };
    await new Promise((r) => setTimeout(r, 10000));
  }
  return { code, body };
}

async function gh(path: string, method: string, payload?: unknown) {
  const r = await fetch(`https://api.github.com/repos/${REPO}${path}`, {
    method,
    headers: {
      authorization: `Bearer ${GH}`,
      accept: "application/vnd.github+json",
      "content-type": "application/json",
      "user-agent": "atlas-watch",
    },
    body: payload ? JSON.stringify(payload) : undefined,
  });
  ghStatus = r.status;
  return { status: r.status, json: await r.json().catch(() => null) };
}

async function openIssues(): Promise<number[]> {
  const r = await gh(`/issues?state=open&labels=live-site`, "GET");
  const list = Array.isArray(r.json) ? r.json : [];
  return list.filter((i: { title: string }) => i.title === TITLE).map((i: { number: number }) => i.number);
}

// one row per run, so "did it actually fire on its own" is a query, not a guess,
// and gh_status shows whether the alert itself got through
async function beat(row: Record<string, unknown>) {
  if (!SB_URL || !SB_KEY) return;
  try {
    await fetch(`${SB_URL}/rest/v1/watch_runs`, {
      method: "POST",
      headers: {
        apikey: SB_KEY,
        authorization: `Bearer ${SB_KEY}`,
        "content-type": "application/json",
        prefer: "return=minimal",
      },
      body: JSON.stringify(row),
    });
  } catch (_e) {
    // a logging failure must never change the verdict
  }
}

// the alert token and the shared key live in watch_cfg, not in this file and not in an
// env var: one short insert puts them there, and only the service role can read them
async function loadCfg() {
  if (!SB_URL || !SB_KEY) return;
  try {
    const r = await fetch(`${SB_URL}/rest/v1/watch_cfg?k=in.(gh_token,watch_secret)&select=k,v`, {
      headers: { apikey: SB_KEY, authorization: `Bearer ${SB_KEY}` },
    });
    const rows = await r.json();
    if (!Array.isArray(rows)) return;
    for (const row of rows) {
      if (row.k === "gh_token" && row.v && !GH) GH = row.v;
      if (row.k === "watch_secret" && row.v) KEY = row.v;
    }
  } catch (_e) {}
}

Deno.serve(async (req) => {
  const url = new URL(req.url);
  const force = url.searchParams.get("force") === "1";
  const started = new Date().toISOString();
  await loadCfg();

  const given = req.headers.get("x-watch-key") ?? "";
  if (!KEY || given !== KEY) {
    return new Response("unauthorized", { status: 401 });
  }

  const root = await get(`${BASE}/`);
  const fails: string[] = [];
  if (root.code !== 200) fails.push(`the site root answered ${root.code}`);

  const title = (root.body.match(/<title>([^<]*)/) ?? [])[1] ?? "";
  if (!title.toUpperCase().includes("ATLAS 19")) fails.push(`the entry page is not the app (title: ${title})`);
  if (root.body.length < 20000) fails.push(`the entry page is only ${root.body.length} bytes, which is the repo page`);
  if (!root.body.includes("jack-site.js?v=")) fails.push("the entry page does not load jack-site.js");

  const assets = [...new Set(root.body.match(/[A-Za-z0-9_.-]+\.(?:js|css)/g) ?? [])].sort();
  const checked: Record<string, number> = {};
  for (const a of assets) {
    const r = await get(`${BASE}/${a}`, 3);
    checked[a] = r.code;
    if (r.code !== 200) fails.push(`${a} answered ${r.code}`);
  }

  if (fails.length === 0) {
    const open = await openIssues();
    for (const n of open) {
      await gh(`/issues/${n}/comments`, "POST", { body: `The live check passed again at ${started}.` });
      await gh(`/issues/${n}`, "PATCH", { state: "closed" });
    }
    await beat({ ok: true, ran_at: started, assets: assets.length, failed: [], gh_status: ghStatus });
    return Response.json({ ok: true, at: started, assets: assets.length, closed: open.length, forced: force, gh: ghStatus });
  }

  const detail = fails.join("; ");
  const body = `The always-on watchdog failed at ${started}. ${detail}`;
  const open = await openIssues();
  if (open.length > 0) {
    await gh(`/issues/${open[0]}/comments`, "POST", { body });
  } else {
    await gh(`/issues`, "POST", { title: TITLE, body, labels: ["live-site"], assignees: [OWNER] });
  }
  await beat({ ok: false, ran_at: started, assets: assets.length, failed: fails, gh_status: ghStatus });
  return Response.json({ ok: false, at: started, failed: fails, assets: assets.length, alert: ghStatus }, { status: 500 });
});
