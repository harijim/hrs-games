/* Optimise Your Health v5: long-term layer (device only, localStorage, no network, no payment code).
   Milestones → free cosmetics · seasonal passes (free + optional premium track) · demo store behind a feature flag ·
   School/Organisation edition · cross-run report history · teacher summary · real-world quests.
   Premium is cosmetic or extra challenges only: nothing here is read by the engine, so scores and energy never change. © 2026 Harpreet Raj Singh. */
'use strict';
(function (root) {
const D = root.OYH_DATA;
/* FEATURE FLAGS. purchasesDemo: show "Buy (demo)" buttons that unlock locally after a parental gate. No real money, ever. */
const OYH_FLAGS = root.OYH_FLAGS = Object.assign({ purchasesDemo: false, edition: '' }, root.OYH_FLAGS || {});
const KEY = 'hrs_health_meta_v5', HIST_MAX = 30;
const COS = Object.fromEntries(D.COSMETICS.map(c => [c.id, c])), PASS = Object.fromEntries(D.PASSES.map(p => [p.id, p]));
const MS = Object.fromEntries(D.MILESTONES.map(m => [m.id, m]));
let store = { get(k, d = null) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
const fresh = () => ({ v: 5, runs: [], modes: {}, weeks: 0, chainsEver: 0, quizRight: 0, quests: [], unlocked: {}, equip: { ...D.COSMETIC_DEFAULT }, ms: {},
  passes: Object.fromEntries(D.PASSES.map(p => [p.id, { xp: 0, claimed: {} }])), owned: {}, chal: {}, flags: { demo: false, edition: false, premiumSchool: false } });
let M = null;
function load() { const r = store.get(KEY); M = r && r.v === 5 ? Object.assign(fresh(), r) : fresh(); D.PASSES.forEach(p => { if (!M.passes[p.id]) M.passes[p.id] = { xp: 0, claimed: {} }; }); return M; }
function save() { store.set(KEY, M); }
function get() { return M || load(); }
function init(opts) {
  if (opts && opts.store) store = opts.store; load();
  // URL switches for testing / organisations (stored locally, reversible from the grown-up panel)
  const q = opts && opts.query;
  if (q) { if (q.get('edition') === 'school') { M.flags.edition = true; save(); } if (q.get('edition') === 'off') { M.flags.edition = false; save(); }
    if (q.get('demoPurchases') === '1') { M.flags.demo = true; save(); } if (q.get('demoPurchases') === '0') { M.flags.demo = false; save(); } }
  if (OYH_FLAGS.edition === 'school') M.flags.edition = true;
  return M;
}
const edition = () => !!get().flags.edition;
const demoOn = () => !edition() && (OYH_FLAGS.purchasesDemo || !!get().flags.demo);
// premium shows up for a mode? School: off by default unless a grown-up enables it. Edition: everything unlocked, store hidden.
const premiumVisible = mode => edition() || (mode !== 'school' || !!get().flags.premiumSchool);
const storeVisible = mode => !edition() && premiumVisible(mode);
const passPremium = () => edition() || !!get().owned['bundle.pass'];
const tierOf = xp => Math.min(D.PASS_TIERS, Math.floor(xp / D.PASS_XP));
function owns(id) {
  const c = COS[id]; if (!c) return false; const m = get();
  if (!c.premium) return id === D.COSMETIC_DEFAULT[c.type] || !!m.unlocked[id];
  if (edition() || m.owned[id]) return true;
  // premium cosmetics on a pass's premium track: unlocked when the tier is reached and the premium track is on
  return passPremium() && D.PASSES.some(p => Object.entries(p.prem).some(([tier, r]) => r.cos === id && tierOf(m.passes[p.id].xp) >= +tier));
}
function unlockedChallenge(id) { const c = D.CHALLENGES.find(x => x.id === id); if (!c) return false; if (!c.premium) return true; if (edition()) return true;
  const p = D.PASSES.find(x => Object.values(x.prem).some(r => r.chal === id)); const tier = p && +Object.entries(p.prem).find(([, r]) => r.chal === id)[0];
  return !!get().owned['chal.' + id] || (passPremium() && p && tierOf(get().passes[p.id].xp) >= tier); }
function equip(id) { const c = COS[id]; if (!c || !owns(id)) return false; get().equip[c.type] = id; save(); return true; }
function equipped() { const m = get(), out = {}; for (const t of ['pot', 'leaf', 'bg']) { const id = m.equip[t]; out[t] = COS[owns(id) ? id : D.COSMETIC_DEFAULT[t]]; } return out; }
function grant(id) { const m = get(); if (!COS[id] || m.unlocked[id]) return false; m.unlocked[id] = Date.now(); return true; }
function hit(id, out) { const m = get(); if (m.ms[id] || !MS[id]) return; m.ms[id] = Date.now(); grant(MS[id].reward); out.push({ kind: 'ms', id, reward: MS[id].reward }); }
/* pass XP from one finished week (game rule): 10 per habit of the pass pillar, +5 for a balanced week */
function weekXp(last) { const H = Object.fromEntries(D.HABITS.map(h => [h.id, h])), xp = {};
  D.PASSES.forEach(p => { xp[p.id] = last.plan.filter(id => H[id] && H[id].p === p.pillar).length * 10 + (last.mom === 'bal' || last.mom === 'shieldEarned' ? 5 : 0); }); return xp; }
function addXp(passId, n, out) {
  const ps = get().passes[passId], t0 = tierOf(ps.xp); ps.xp += n; const t1 = tierOf(ps.xp);
  for (let t = t0 + 1; t <= t1; t++) { const p = PASS[passId], fr = p.free[t], pr = p.prem[t];
    if (fr && fr.cos) grant(fr.cos);
    out.push({ kind: 'tier', pass: passId, tier: t, free: fr || null, prem: pr && passPremium() ? pr : null }); }
}
/* called after every finished week */
function onWeek(S, last) {
  const m = get(), out = []; m.weeks++;
  hit('week1', out);
  if (last.chains.length) { m.chainsEver += last.chains.length; hit('chain1', out); }
  if (last.momN >= 3) hit('mom3', out);
  if (last.dailyN >= 5) hit('all5', out);
  if (S.careActs >= 3) hit('care3', out);
  if (S.rooted.length >= 3) hit('root3', out);
  const xp = weekXp(last); for (const id in xp) if (xp[id]) addXp(id, xp[id], out);
  save(); return out;
}
function onQuiz(ok) { const m = get(), out = []; if (ok) { m.quizRight++; if (m.quizRight >= 5) hit('quiz5', out); save(); } return out; }
/* called once at the end of a run */
function onRun(S, r) {
  const m = get(), out = [];
  m.runs.push({ t: Date.now(), mode: S.mode, total: r.total, grade: r.grade, long: r.long, momBest: r.momBest, rooted: r.rooted.length,
    chains: Object.values(r.chains).reduce((a, b) => a + b, 0), care: r.careActs, facts: S.factsSeen.length, qr: r.quizRight, qa: r.quizAsked, vals: r.vals.map(Math.round), weeks: S.T });
  if (m.runs.length > HIST_MAX) m.runs = m.runs.slice(-HIST_MAX);
  m.modes[S.mode] = (m.modes[S.mode] || 0) + 1; m.runsTotal = (m.runsTotal || 0) + 1;
  hit('run1', out); if (r.total >= 80) hit('bloom', out); if (m.runsTotal >= 3) hit('runs3', out);
  if (['school', 'college', 'adult'].every(k => m.modes[k])) hit('modes3', out);
  save(); return out;
}
function onChallenge(C) {
  const m = get(), out = [], r = C.result, rec = m.chal[C.id] || { best: 0, done: 0, plays: 0 }; rec.plays++;
  if (r.complete) rec.done++; rec.best = Math.max(rec.best, r.stars); m.chal[C.id] = rec;
  const ch = D.CHALLENGES.find(c => c.id === C.id); addXp(ch.pass, r.pts * 3 + (r.complete ? 20 : 0), out);
  if (r.complete) hit('chal1', out);
  save(); return out;
}
function onQuest(id) { const m = get(), out = []; m.quests.push({ id, t: Date.now() }); if (m.quests.length > 200) m.quests = m.quests.slice(-200); if (m.quests.length >= 3) hit('quest3', out); save(); return out; }
/* featured pass by the real calendar month; all passes always progress, nothing expires, no countdowns */
const featured = (d = new Date()) => D.PASSES.find(p => p.months.includes(d.getMonth())) || D.PASSES[0];
const todayDay = (d = new Date()) => D.DAYS.find(x => x.m === d.getMonth());
/* demo purchase: only when the flag is on, only after the parental gate passed (caller), never charges anything */
function demoBuy(id) { if (!demoOn()) return false; const m = get(); m.owned[id] = Date.now(); m.demoLog = (m.demoLog || []).concat([{ id, t: Date.now() }]).slice(-50); save(); return true; }
function setFlag(k, v) { get().flags[k] = !!v; save(); }
/* cross-run report data */
function history() { return get().runs.slice(); }
function trend(key) { const r = get().runs; if (r.length < 2) return 0; const a = r.slice(-3), b = r.slice(-6, -3); if (!b.length) return 0;
  const f = x => key === 'total' ? x.total : x.long[key]; const av = arr => arr.reduce((s, x) => s + f(x), 0) / arr.length; return Math.round(av(a) - av(b)); }
/* teacher summary: aggregate only, no names, stays on this device */
function teacherSummary() {
  const r = get().runs, n = r.length, av = f => n ? Math.round(r.reduce((s, x) => s + f(x), 0) / n) : 0;
  const pil = D.PILLARS.map((p, i) => ({ id: p.id, avg: av(x => x.vals[i] || 0) }));
  const qa = r.reduce((s, x) => s + (x.qa || 0), 0), qr = r.reduce((s, x) => s + (x.qr || 0), 0);
  return { runs: n, byMode: { ...get().modes }, avgScore: av(x => x.total), hhi: av(x => x.long.hhi), pcs: av(x => x.long.pcs), rs: av(x => x.long.rs),
    pillars: pil, facts: r.reduce((s, x) => s + (x.facts || 0), 0), quizPct: qa ? Math.round(qr / qa * 100) : null, quests: get().quests.length,
    chal: Object.values(get().chal).reduce((s, c) => s + c.done, 0), weakest: pil.slice().sort((a, b) => a.avg - b.avg)[0] };
}
function reset() { M = fresh(); save(); }
root.OYH_META = { OYH_FLAGS, KEY, init, get, save, edition, demoOn, premiumVisible, storeVisible, passPremium, tierOf, owns, unlockedChallenge, equip, equipped, grant,
  onWeek, onQuiz, onRun, onChallenge, onQuest, featured, todayDay, demoBuy, setFlag, history, trend, teacherSummary, weekXp, reset, COS, PASS };
})(typeof window !== 'undefined' ? window : globalThis);
