const HOST = 'https://auth.bitfifinance.com';
const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV1bHRxZWZ3YWxoeHZtY3l6aWhsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk2MzA5ODAsImV4cCI6MjEwNTIwNjk4MH0.4eaBFBavT2k89Aveykx9i9NwRM-pF-KpDDXtBnWHJx4';
const USER_TOKEN = process.env.USER_TOKEN || 'eyJhbGciOiJFUzI1NiIsImtpZCI6IjIyODI0MTcxLTM3MGItNGJmZC1hYmJhLTdlMjhkOWI3NTQ5NCIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJodHRwczovL3V1bHRxZWZ3YWxoeHZtY3l6aWhsLnN1cGFiYXNlLmNvL2F1dGgvdjEiLCJzdWIiOiJjNmQ4YjFmYi03ZWYxLTQ4NGQtOTdlZS03N2Y0Y2Y5NzZiMjYiLCJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoxNzk4NDc0NjIwLCJpYXQiOjE3OTg0NzEwMjAsImVtYWlsIjoia2FzZXkuc2VpZG9uQGZ1bGxjb250Lm9yZyIsInBob25lIjoiIiwiYXBwX21ldGFkYXRhIjp7InByb3ZpZGVyIjoiZW1haWwiLCJwcm92aWRlcnMiOlsiZW1haWwiXX0sInVzZXJfbWV0YWRhdGEiOnsiY291bnRyeSI6IlVTIiwiZW1haWwiOiJrYXNleS5zZWlkb25AZnVsbGNvbnQub3JnIiwiZW1haWxfdmVyaWZpZWQiOnRydWUsInBob25lX3ZlcmlmaWVkIjpmYWxzZSwic3BvbnNvcl91c2VybmFtZSI6IkJpdEZpIiwic3ViIjoiYzZkOGIxZmItN2VmMS00ODRkLTk3ZWUtNzdmNGNmOTc2YjI2IiwidGVybXNfdmVyc2lvbiI6IjIwMjYtMTIifSwicm9sZSI6ImF1dGhlbnRpY2F0ZWQiLCJhYWwiOiJhYWwyIiwiYW1yIjpbeyJtZXRob2QiOiJ0b3RwIiwidGltZXN0YW1wIjoxNzk4NDQwODk4fSx7Im1ldGhvZCI6Im90cCIsInRpbWVzdGFtcCI6MTc5ODQwNjkzMH1dLCJzZXNzaW9uX2lkIjoiNTM3MDRlMmUtYWViMy00OTQ2LWJlYjAtMjc4OWYxNGNkZTQyIiwiaXNfYW5vbnltb3VzIjpmYWxzZX0.wrgEv3g6okwY3SwwvgeBWH_GOX3qupB42aSJX56_tUVcth0p8jC1fmHxz683X3CeMUNpZnTCsJcJSUv2brIu3Q';
const USER_SUB = process.env.USER_SUB || 'c6d8b1fb-7ef1-484d-97ee-77f4cf976b26';
const DURATION_MS = Number(process.env.DURATION_MS || 720000);
const CONCURRENCY = Number(process.env.CONCURRENCY || 50);
const args = process.argv.slice(2);
const shardIdx = args.indexOf('--shard');
const SHARD = shardIdx >= 0 ? Number(args[shardIdx + 1] || 0) : 0;

const anonHeaders = { apikey: ANON, Authorization: `Bearer ${ANON}`, Accept: 'application/json' };
const authHeaders = { apikey: ANON, Authorization: `Bearer ${USER_TOKEN}`, Accept: 'application/json' };
const jsonHeaders = { ...anonHeaders, 'Content-Type': 'application/json' };

const endpoints = [
  { name: 'profiles_all', method: 'GET', path: '/rest/v1/profiles?select=*&limit=1', headers: anonHeaders },
  { name: 'profiles_id', method: 'GET', path: `/rest/v1/profiles?select=*&id=eq.${USER_SUB}&limit=1`, headers: authHeaders },
  { name: 'profiles_email', method: 'GET', path: '/rest/v1/profiles?select=email&limit=1', headers: anonHeaders },
  { name: 'transactions', method: 'GET', path: '/rest/v1/transactions?select=*&limit=50', headers: authHeaders },
  { name: 'contracts', method: 'GET', path: '/rest/v1/contracts?select=*&limit=50', headers: authHeaders },
  { name: 'balances', method: 'GET', path: '/rest/v1/balances?select=*&limit=50', headers: authHeaders },
  { name: 'internal_transfers', method: 'GET', path: '/rest/v1/internal_transfers?select=*&limit=50', headers: authHeaders },
  { name: 'rpc_sponsor_lookup', method: 'POST', path: '/rest/v1/rpc/sponsor_lookup', headers: jsonHeaders, body: '{"p_username":"BitFi"}' },
  { name: 'rpc_sponsor_card', method: 'POST', path: '/rest/v1/rpc/sponsor_card', headers: jsonHeaders, body: '{"p_username":"BitFi"}' },
  { name: 'rpc_email_domain_allowed', method: 'POST', path: '/rest/v1/rpc/email_domain_allowed', headers: jsonHeaders, body: '{"p_email":"probe@example.com"}' },
  { name: 'rpc_network_member_search', method: 'POST', path: '/rest/v1/rpc/my_network_member_search', headers: { ...authHeaders, 'Content-Type': 'application/json' }, body: '{"p_query":"pr","p_limit":50}' },
  { name: 'rpc_my_rank', method: 'POST', path: '/rest/v1/rpc/my_rank', headers: { ...authHeaders, 'Content-Type': 'application/json' }, body: '{}' },
  { name: 'auth_settings', method: 'GET', path: '/auth/v1/settings', headers: anonHeaders },
  { name: 'auth_jwks', method: 'GET', path: '/auth/v1/.well-known/jwks.json', headers: anonHeaders },
];

const startedAt = Date.now();
const endAt = startedAt + DURATION_MS;

const stats = { sent: 0, ok: 0, status2xx: 0, status4xx: 0, status5xx: 0, status429: 0, timeouts: 0, errors: 0, totalMs: 0, statusCounts: {}, errorCounts: {}, perEndpoint: {} };
let windowSent = 0, windowOk = 0, window5xx = 0, window429 = 0, windowTimeouts = 0, windowMs = 0, windowStart = Date.now();

function inc(map, key) { map[key] = (map[key] || 0) + 1; }

async function hit(ep, idx) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  const t0 = Date.now();
  try {
    const res = await fetch(HOST + ep.path, { method: ep.method, headers: ep.headers, body: ep.body, signal: ctrl.signal });
    await res.arrayBuffer();
    const dt = Date.now() - t0;
    stats.sent++; windowSent++;
    stats.totalMs += dt; windowMs += dt;
    inc(stats.statusCounts, res.status);
    if (res.status >= 200 && res.status < 300) { stats.status2xx++; windowOk++; }
    else if (res.status === 429) { stats.status429++; stats.status4xx++; window429++; }
    else if (res.status >= 500) { stats.status5xx++; window5xx++; }
    else if (res.status >= 400) stats.status4xx++;
    if (res.status >= 400) {
      const key = `${ep.name}:${res.status}`;
      inc(stats.errorCounts, key);
      inc(windowErrors, key);
    }
  } catch (e) {
    const dt = Date.now() - t0;
    stats.sent++; windowSent++;
    stats.totalMs += dt; windowMs += dt;
    if (e.name === 'AbortError') { stats.timeouts++; windowTimeouts++; inc(stats.errorCounts, `${ep.name}:timeout`); inc(windowErrors, `${ep.name}:timeout`); }
    else { stats.errors++; windowTimeouts++; windowTimeouts++; inc(stats.errorCounts, `${ep.name}:${e.cause?.code || e.name}`); inc(windowErrors, `${ep.name}:${e.cause?.code || e.name}`); }
  } finally { clearTimeout(timer); }
}

let windowErrors = {};
let stop = false;
function report() {
  const now = Date.now();
  const dt = (now - windowStart) / 1000;
  const total = (now - startedAt) / 1000;
  const rps = windowSent / dt;
  const avg = windowSent ? windowMs / windowSent : 0;
  const topErrors = Object.entries(windowErrors).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => `${k}=${v}`).join(',');
  console.log(JSON.stringify({
    t: new Date(now).toISOString(), shard: SHARD, elapsed_s: Number(total.toFixed(1)),
    sent: stats.sent, ok: stats.status2xx, "2xx": stats.status2xx, "4xx": stats.status4xx, "5xx": stats.status5xx, "429": stats.status429, timeouts: stats.timeouts, errors: stats.errors,
    rps: Number(rps.toFixed(1)), avg_ms: Number(avg.toFixed(1)),
    window: { sent: windowSent, ok: windowOk, "5xx": window5xx, "429": window429, timeouts: windowTimeouts },
    status_counts: stats.statusCounts, top_errors: topErrors, top_errors_total: Object.entries(stats.errorCounts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => `${k}=${v}`).join(',')
  }));
  windowSent = 0; windowOk = 0; window5xx = 0; window429 = 0; windowTimeouts = 0; windowMs = 0; windowStart = now; windowErrors = {};
}

const reportTimer = setInterval(report, 15000);

async function worker(wid) {
  let i = (SHARD * 7919 + wid * 104729 + 13) % endpoints.length;
  while (!stop && Date.now() < endAt) {
    const ep = endpoints[i % endpoints.length];
    i++;
    await hit(ep, i);
  }
}

console.log(JSON.stringify({ event: "start", shard: SHARD, concurrency: CONCURRENCY, duration_ms: DURATION_MS, host: HOST, user_token_len: USER_TOKEN.length, user_sub: USER_SUB, endpoints: endpoints.length, ts: new Date().toISOString() }));

setTimeout(() => { stop = true; }, DURATION_MS);
await Promise.all(Array.from({ length: CONCURRENCY }, (_, wid) => worker(wid)));
clearInterval(reportTimer);
report();
console.log(JSON.stringify({ event: "done", shard: SHARD, sent: stats.sent, ok: stats.status2xx, "2xx": stats.status2xx, "4xx": stats.status4xx, "5xx": stats.status5xx, "429": stats.status429, timeouts: stats.timeouts, errors: stats.errors, status_counts: stats.statusCounts, error_counts: stats.errorCounts, ts: new Date().toISOString() }));
