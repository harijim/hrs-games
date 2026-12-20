/* Optimise Your Health v5: game engine. Pure state transitions on a JSON-saveable state S (no DOM, no network).
   All numbers are invented game rules, not medical data. Premium/cosmetic state never enters this file:
   scores and energy are identical with or without premium. © 2026 Harpreet Raj Singh. */
'use strict';
(function (root) {
const D = root.OYH_DATA;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const r1 = v => Math.round(v * 10) / 10;
const PIDS = D.PILLARS.map(p => p.id), DAILY = D.PILLARS.filter(p => p.daily).map(p => p.id);
const SLOW = Object.fromEntries(D.PILLARS.map(p => [p.id, p.slow || 1]));
const ACCS = ['slp', 'str', 'jnk', 'scr', 'bnd', 'fit'];
const K = 1.5; // habit/event pillar points multiplier (game tuning)
const ENERGY_DIV = 20, FOCUS_DIV = 22, POOL_MIN = 6, POOL_MAX = 26;
const R = D.RULES;
const HAB = Object.fromEntries(D.HABITS.map(h => [h.id, h])), EVT = Object.fromEntries(D.EVENTS.map(e => [e.id, e]));
const FACT = Object.fromEntries(D.FACTS.map(f => [f.id, f])), QZ = Object.fromEntries(D.QUIZ.map(q => [q.id, q]));
const MCODE = { school: 's', college: 'c', adult: 'a' };
const inMode = (x, m) => (x.modes || 'sca').includes(MCODE[m]);
const START = {
  school: { p: { food: 55, move: 55, sleep: 55, calm: 58, habit: 55, care: 50 }, a: { slp: 1, str: 1, jnk: 1, scr: 1, bnd: 3, fit: 2 } },
  college: { p: { food: 50, move: 50, sleep: 48, calm: 50, habit: 52, care: 45 }, a: { slp: 3, str: 3, jnk: 2, scr: 3, bnd: 2, fit: 2 } },
  adult: { p: { food: 48, move: 45, sleep: 48, calm: 45, habit: 50, care: 42 }, a: { slp: 3, str: 4, jnk: 3, scr: 2, bnd: 2, fit: 1 } },
};
function rnd(S) { let x = S.rs = (S.rs + 0x6D2B79F5) | 0; x = Math.imul(x ^ x >>> 15, x | 1); x ^= x + Math.imul(x ^ x >>> 7, x | 61); return ((x ^ x >>> 14) >>> 0) / 4294967296; }
const ritOf = m => D.RITU.find(r => r.months.includes(m % 12));
const monthOf = S => (D.MODES[S.mode].m0 + S.week) % 12;
const snap = S => ({ w: S.week, p: { ...S.p }, vit: { ...S.vit }, a: { ...S.a } });

function newGame(mode, seed) {
  const M = D.MODES[mode], st = START[mode];
  const S = { v: 5, mode, seed: seed >>> 0, rs: seed >>> 0, week: 0, T: M.T, phase: 'event', over: false,
    p: { ...st.p }, a: { ...st.a }, vit: {}, pool: {}, base: {}, next: { e: 0, a: 0, t: 0 }, used: [], event: null, choice: null, plan: [],
    queue: [], counts: {}, factsSeen: [], quizAsked: [], quizRight: 0, flags: {}, hist: [], last: null, quiz: null, curve: null, sick: 0,
    // v5 long-term layer
    streak: Object.fromEntries(PIDS.map(k => [k, 0])), miss: Object.fromEntries(PIDS.map(k => [k, 0])), rooted: [],
    cov: [], mom: { n: 0, best: 0, shields: 0, toShield: 0, restReady: true, log: [] }, chains: {}, careActs: 0, strHist: [], rootBonus: 0 };
  computeVitals(S, 0); S.hist.push(snap(S)); startWeek(S); return S;
}
const rootedN = S => S.rooted.length;
const rootBonusOf = S => Math.min(R.rootEnergyMax, Math.floor(rootedN(S) / R.rootPerEnergy));
function startWeek(S) {
  const M = D.MODES[S.mode];
  const due = S.queue.filter(q => q.due <= S.week); S.queue = S.queue.filter(q => q.due > S.week);
  S.sick = 0; S.dueMsgs = [];
  due.forEach(q => { const dp = {}, da = {}, ex = {}; addFx(dp, da, q.fx, 1, ex);
    for (const k in dp) S.p[k] = r1(clamp(S.p[k] + dp[k], 0, 100)); for (const k in da) S.a[k] = r1(clamp(S.a[k] + da[k], 0, 10));
    S.next.e += ex.en || 0; S.next.a += ex.at || 0; if (ex.sick) { S.sick = 1; S.next.e -= 2; } S.dueMsgs.push(q.m); });
  if (due.length) computeVitals(S, 0);
  // ONE shared weekly ⚡ energy pool. Rooted pillars (consistent habits) raise the baseline.
  S.rootBonus = rootBonusOf(S);
  let pool = M.energy + Math.round((S.vit.energy - 55) / ENERGY_DIV) + Math.round((S.vit.focus - 55) / FOCUS_DIV) + S.rootBonus;
  pool += (S.next.e || 0) + (S.next.a || 0) + (S.next.t || 0); S.next = { e: 0, a: 0, t: 0 };
  S.curve = null;
  if (M.curveball && S.week > 0 && rnd(S) < M.curveball) { const c = D.CURVEBALLS[Math.floor(rnd(S) * D.CURVEBALLS.length)]; S.curve = c.id; pool += c.pool || 0; }
  pool = clamp(pool, POOL_MIN, POOL_MAX);
  S.pool = { e: pool }; S.base = { e: pool };
  // draw an event: unused, right mode; cards that fit this month are 4x likelier (awareness days 6x)
  const m = monthOf(S);
  let cands = D.EVENTS.filter(e => inMode(e, S.mode) && !S.used.includes(e.id) && (!e.months || e.months.includes(m)));
  if (!cands.length) cands = D.EVENTS.filter(e => inMode(e, S.mode) && !e.months);
  const w = cands.map(e => e.day ? 6 : e.months ? 4 : 1), tot = w.reduce((a, b) => a + b, 0); let r = rnd(S) * tot, pick = cands[0];
  for (let i = 0; i < cands.length; i++) { r -= w[i]; if (r <= 0) { pick = cands[i]; break; } }
  S.event = pick.id; S.used.push(pick.id); S.choice = null; S.plan = []; S.phase = 'event'; S.last = null; S.quiz = null;
}
const afford = (pool, c) => pool.e >= c;
const spend = (pool, c, s = 1) => { pool.e -= s * c; };
const isRooted = (S, p) => S.rooted.includes(p);
// interactions through the one pool: sleep debt and high stress make habits cost more; rooted pillars make theirs cheaper
function habitCost(S, h) {
  let c = h.cost;
  if (S.a.slp >= 5 && !h.noTax) c += 1;
  if (S.a.str >= 7 && (h.p === 'move' || h.p === 'food')) c += 1;
  if (isRooted(S, h.p) && h.cost >= 2) c -= 1;
  return Math.max(1, c);
}
function chooseEvent(S, i) {
  const e = EVT[S.event]; if (S.phase !== 'event') return false;
  if (i === -1) { S.choice = -1; S.phase = 'plan'; return true; }
  const c = e.choices[i]; if (!c || !afford(S.pool, c.cost)) return false;
  spend(S.pool, c.cost); S.choice = i; S.phase = 'plan'; return true;
}
function unchoose(S) {
  if (S.phase !== 'plan') return;
  S.plan.forEach(id => spend(S.pool, habitCost(S, HAB[id]), -1)); S.plan = [];
  if (S.choice >= 0) spend(S.pool, EVT[S.event].choices[S.choice].cost, -1);
  S.choice = null; S.phase = 'event';
}
const habitsFor = S => D.HABITS.filter(h => inMode(h, S.mode));
const habitLocked = (S, h) => h.once && S.flags['once_' + h.id];
function toggleHabit(S, id) {
  if (S.phase !== 'plan') return false; const h = HAB[id]; if (!h || !inMode(h, S.mode)) return false;
  const c = habitCost(S, h), at = S.plan.indexOf(id);
  if (at >= 0) { S.plan.splice(at, 1); spend(S.pool, c, -1); return true; }
  if (habitLocked(S, h) || !afford(S.pool, c)) return false;
  S.plan.push(id); spend(S.pool, c); return true;
}
function computeVitals(S, hyg) {
  const p = S.p, a = S.a, sick = S.sick ? 1 : 0;
  S.vit = {
    energy: Math.round(clamp(30 + p.food * 0.22 + p.move * 0.2 + a.fit * 2 - a.slp * 3 - a.jnk * 1.5 - sick * 15, 5, 100)),
    mood: Math.round(clamp(22 + p.calm * 0.4 + p.move * 0.08 + p.sleep * 0.08 + a.bnd * 1.2 - a.str * 3 - a.slp * 1, 5, 100)),
    immunity: Math.round(clamp(36 + p.food * 0.12 + p.sleep * 0.15 + p.habit * 0.12 + p.care * 0.08 + hyg * 8 + a.fit - a.slp * 2 - a.str * 1.6 - sick * 10, 5, 100)),
    focus: Math.round(clamp(32 + p.sleep * 0.3 + p.calm * 0.15 + p.habit * 0.05 - a.slp * 3 - a.scr * 2 - Math.max(0, a.str - 4) * 2.5, 5, 100)),
  };
}
function addFx(dp, da, fx, mult, extra) {
  for (const k in fx) {
    const v = fx[k];
    if (PIDS.includes(k)) dp[k] = (dp[k] || 0) + v * mult;
    else if (ACCS.includes(k)) da[k] = (da[k] || 0) + v;
    else extra[k] = (extra[k] || 0) + v;
  }
}
// which pillars this week's plan (and event choice) actually covered
function coverage(S) {
  const set = new Set(S.plan.map(id => HAB[id].p));
  const e = EVT[S.event], ch = S.choice >= 0 ? e.choices[S.choice] : null;
  if (ch) for (const k in ch.fx) if (PIDS.includes(k) && ch.fx[k] >= 2) set.add(k);
  return PIDS.filter(k => set.has(k));
}
// chain reactions: combos inside one week
function chainsFor(S, cov) {
  const has = need => need.every(n => n.startsWith('h:') ? n.slice(2).split('|').some(id => S.plan.includes(id)) : cov.includes(n));
  return D.CHAINS.filter(c => has(c.need));
}
function endWeek(S) {
  if (S.phase !== 'plan') return null;
  const M = D.MODES[S.mode], e = EVT[S.event], m = monthOf(S), rit = ritOf(m);
  const dp = {}, da = {}, ex = {}, notes = [], laters = [];
  const before = { p: { ...S.p }, vit: { ...S.vit }, a: { ...S.a } };
  const ch = S.choice >= 0 ? e.choices[S.choice] : null;
  if (ch) { addFx(dp, da, ch.fx, K, ex); ch.l.forEach(l => S.queue.push({ due: S.week + l.in, fx: l.fx, m: l.m })); if ((ch.fx.care || 0) > 0) S.careActs++; }
  const plan = S.plan.map(id => HAB[id]);
  plan.forEach(h => { addFx(dp, da, h.fx, K, ex); S.counts[h.id] = (S.counts[h.id] || 0) + 1; if (h.once) S.flags['once_' + h.id] = 1; if (h.p === 'care') S.careActs++; });
  if (S.plan.includes('seasonal')) { dp.food = (dp.food || 0) + 1.5; da.jnk = (da.jnk || 0) - 0.5; notes.push(['n.season', { rit: rit.id }]); }
  // chain reactions
  const cov = coverage(S), chains = chainsFor(S, cov);
  chains.forEach(c => { addFx(dp, da, c.fx, K, ex); S.chains[c.id] = (S.chains[c.id] || 0) + 1; });
  // background drains (life happens)
  const hasP = p => plan.some(h => h.p === p), has = id => S.plan.includes(id);
  da.slp = (da.slp || 0) + M.drain.slp * (hasP('sleep') ? 0.5 : 1);
  if (!has('curfew') && !has('screens') && !has('winddown')) da.scr = (da.scr || 0) + M.drain.scr;
  if (!hasP('food')) da.jnk = (da.jnk || 0) + M.drain.jnk;
  da.bnd = (da.bnd || 0) - 0.6;
  if (!hasP('move') && !has('yoga')) da.fit = (da.fit || 0) - 0.5;
  // stress: gains are buffered by the bond bank (family/friends) and a strong Stress-management pillar
  let gain = M.drain.str + Math.max(0, da.str || 0), relief = Math.min(0, da.str || 0);
  const buf = Math.min(0.45, S.a.bnd / 20) + (S.p.calm >= 60 ? 0.15 : 0);
  if (S.a.bnd >= 4 && gain >= 2) notes.push(['n.buffer']);
  if (S.p.calm >= 60 && gain >= 1.5) notes.push(['n.calmbuf']);
  da.str = gain * (1 - buf) + relief;
  for (const k of ACCS) S.a[k] = r1(clamp(S.a[k] + (da[k] || 0), 0, 10));
  // pillar upkeep: uninvested pillars fade (check-ups and rooted pillars fade slowly); gains taper near the top
  for (const k of PIDS) { const d = dp[k] || 0; S.p[k] += d > 0 ? d * clamp((110 - S.p[k]) / 60, 0.25, 1) : d;
    if (d <= 0) S.p[k] -= M.decay * SLOW[k] * (isRooted(S, k) ? 0.5 : 1); }
  const a = S.a, p = S.p;
  p.food += -a.jnk * 0.35;
  p.move += a.fit * 0.4 - a.slp * 0.15;
  p.sleep += -a.slp * 0.45 - a.scr * 0.2;
  p.calm += a.bnd * 0.2 - Math.max(0, a.str - 5) * 0.5;
  p.habit += -a.scr * 0.1;
  for (const k of PIDS) p[k] = r1(clamp(p[k], 0, 100));
  S.next.e += ex.en || 0; S.next.a += ex.at || 0;
  if (ex.chk && !S.flags.chk) { S.flags.chk = 1; S.queue.push({ due: S.week + 1, fx: { str: -1 }, m: 'checkup' }); }
  const hyg = (ex.hyg || 0) > 0 ? 1 : 0;
  computeVitals(S, hyg);
  // risks for next week (seeded)
  if (plan.some(h => h.intense) && a.slp >= 6) { notes.push(['n.injuryRisk']); if (rnd(S) < 0.45) S.queue.push({ due: S.week + 1, fx: { move: -3, en: -1 }, m: 'injury' }); }
  if (S.vit.immunity < 40 && !S.queue.some(q => q.m === 'caughtcold' || q.m === 'sick')) {
    let pr = 0.3 + ([6, 7, 11, 0].includes(m) ? 0.15 : 0); if (hyg) pr /= 2; if (S.flags.chk) pr *= 0.8;
    notes.push(['n.sickRisk']); if (rnd(S) < pr) S.queue.push({ due: S.week + 1, fx: { sick: 1, move: -2 }, m: 'sick' });
  }
  if (a.slp >= 5) notes.push(['n.tired']);
  if (a.str >= 8) notes.push(['n.burnout']);
  if (a.scr >= 6) notes.push(['n.screens']);
  if (a.jnk >= 6) notes.push(['n.junk']);
  if (a.fit >= 5) notes.push(['n.fit']);
  if (S.vit.energy >= 70) notes.push(['n.rested']); else if (S.vit.energy < 40) notes.push(['n.lowE']);
  if (!S.plan.length) notes.push(['n.quiet']);
  // v5: pillar streaks → rooting (a miss pauses; only two misses in a row fade a streak by one, never to zero at once)
  const wasRooted = S.rooted.slice(), newlyRooted = [];
  for (const k of PIDS) {
    if (cov.includes(k)) { S.streak[k]++; S.miss[k] = 0; } else { S.miss[k]++; if (S.miss[k] >= 2) { S.streak[k] = Math.max(0, S.streak[k] - 1); } }
    const r = S.streak[k] >= R.rootWeeks;
    if (r && !wasRooted.includes(k)) { S.rooted.push(k); newlyRooted.push(k); }
    if (!r && wasRooted.includes(k)) S.rooted = S.rooted.filter(x => x !== k);
  }
  // v5: momentum (balanced weeks). Missing never costs points: a rest week, a shield or a fresh start.
  const dailyN = cov.filter(k => DAILY.includes(k)).length, mo = S.mom; let momEv;
  if (dailyN >= R.balancedPillars) { mo.n++; mo.best = Math.max(mo.best, mo.n); mo.restReady = true; mo.toShield++; momEv = 'bal';
    if (mo.toShield >= R.shieldEvery) { mo.toShield = 0; if (mo.shields < R.shieldMax) { mo.shields++; momEv = 'shieldEarned'; } } }
  else if (mo.restReady) { mo.restReady = false; momEv = 'rest'; }
  else if (mo.shields > 0) { mo.shields--; momEv = 'shield'; }
  else { mo.n = 0; momEv = 'fresh'; }
  mo.log.push(momEv);
  S.cov.push(cov); S.strHist.push(a.str);
  // one real fact for this week, chosen to fit what happened
  const fact = pickFact(S, e, plan, chains);
  if (fact) S.factsSeen.push(fact);
  S.hist.push(snap(S));
  if (M.quiz.includes(S.week)) S.quiz = makeQuiz(S);
  S.long = longScores(S);
  S.last = { before, notes: dedupe(notes).slice(0, 4), laters, fact, choice: S.choice, plan: S.plan.slice(), curve: S.curve,
    cov, dailyN, chains: chains.map(c => c.id), mom: momEv, momN: mo.n, newlyRooted, rootBonusNext: rootBonusOf(S), long: S.long };
  S.phase = 'result';
  return S.last;
}
const dedupe = arr => { const seen = new Set(); return arr.filter(n => { const k = n[0]; if (seen.has(k)) return false; seen.add(k); return true; }); };
function pickFact(S, e, plan, chains) {
  const ok = id => FACT[id] && inMode(FACT[id], S.mode) && !S.factsSeen.includes(id);
  const cands = [];
  if (S.a.slp >= 5) cands.push('sleepadult', 'sleepteen', 'sleep_habits');
  if (e.fact) cands.push(e.fact);
  if (e.day && e.fact) return ok(e.fact) ? e.fact : null || pickRest();
  plan.forEach(h => (D.HABIT_FACT[h.id] || []).forEach(f => cands.push(f)));
  (chains || []).forEach(c => cands.push(c.fact));
  if (plan.some(h => h.trad)) cands.push('interact');
  if (S.a.jnk >= 5) cands.push('nin_upf', 'sugar', 'salt', 'nin_burden', 'fibre');
  if (S.a.str >= 6) cands.push('stress_what', 'stress_tips', 'burnout', 'teen_mh');
  const pick = cands.filter(ok);
  if (pick.length) return pick[Math.floor(rnd(S) * Math.min(pick.length, 3))];
  return pickRest();
  function pickRest() { const rest = D.FACTS.filter(f => ok(f.id)); return rest.length ? rest[Math.floor(rnd(S) * rest.length)].id : null; }
}
function makeQuiz(S) {
  const M = D.MODES[S.mode];
  let qs = D.QUIZ.filter(q => inMode(q, S.mode) && !S.quizAsked.includes(q.id));
  const seen = qs.filter(q => S.factsSeen.includes(q.fact)); if (seen.length) qs = seen;
  if (!qs.length) return null;
  const q = qs[Math.floor(rnd(S) * qs.length)]; S.quizAsked.push(q.id);
  let idx = [0, 1, 2].slice(0, q.o.length);
  if (M.quizOpts === 2) idx = [0, 1 + Math.floor(rnd(S) * (q.o.length - 1))];
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return { id: q.id, opts: idx, ans: null };
}
function answerQuiz(S, i) {
  if (!S.quiz || S.quiz.ans != null) return null;
  S.quiz.ans = i; const ok = S.quiz.opts[i] === 0;
  if (ok) { S.next.a += 1; S.quizRight++; }
  if (!S.factsSeen.includes(QZ[S.quiz.id].fact)) S.factsSeen.push(QZ[S.quiz.id].fact);
  return ok;
}
function nextWeek(S) {
  if (S.phase !== 'result') return;
  S.week++;
  if (S.week >= S.T) { S.phase = 'end'; S.over = true; S.result = score(S); return; }
  startWeek(S);
}
/* long-term game measures: Healthy Habits Index, Preventive Care Score, Resilience Score (0-100) */
function longScores(S) {
  const weeks = S.cov.length || 1, p = S.p;
  const avgCov = S.cov.reduce((s, c) => s + c.filter(k => DAILY.includes(k)).length / DAILY.length, 0) / weeks;
  const stk = DAILY.reduce((s, k) => s + Math.min(1, S.streak[k] / 4), 0) / DAILY.length;
  const hhi = Math.round(100 * (0.55 * avgCov + 0.45 * stk));
  const pcs = Math.round(clamp(0.55 * p.care + 45 * Math.min(1, S.careActs / D.MODES[S.mode].careTarget), 0, 100));
  const avgStr = S.strHist.length ? S.strHist.reduce((s, v) => s + v, 0) / S.strHist.length : S.a.str;
  const chainsN = Object.values(S.chains).reduce((s, v) => s + v, 0);
  const rs = Math.round(clamp(0.3 * p.calm + 0.25 * p.sleep + 0.25 * (100 - avgStr * 10) + 0.2 * Math.min(100, S.a.bnd * 15) + Math.min(5, chainsN * 0.5), 0, 100));
  return { hhi, pcs, rs };
}
const util = p => 100 * Math.pow(clamp((p - 25) / 70, 0, 1), 0.9);
function score(S) {
  const M = D.MODES[S.mode], a = S.a, p = S.p;
  const pillarScore = PIDS.reduce((s, k) => s + util(p[k]), 0) / PIDS.length;
  const hv = S.hist.slice(1); const vitScore = hv.length ? hv.reduce((s, h) => s + (h.vit.energy + h.vit.mood + h.vit.immunity + h.vit.focus) / 4, 0) / hv.length : 50;
  const sustain = clamp(100 - (a.slp * 7 + a.str * 6 + a.jnk * 3 + a.scr * 3), 0, 100);
  const long = longScores(S), longAvg = (long.hhi + long.pcs + long.rs) / 3;
  let total = Math.round(clamp(0.35 * pillarScore + 0.2 * vitScore + 0.15 * sustain + 0.3 * longAvg, 0, 100));
  total = Math.max(total, M.floor);
  const grade = total >= 90 ? 'Ap' : total >= 80 ? 'A' : total >= 70 ? 'B' : total >= 60 ? 'C' : total >= 45 ? 'D' : 'E';
  const ti = D.TITLES.findIndex(x => total >= x[0]);
  const vals = PIDS.map(k => p[k]), mx = Math.max(...vals), mn = Math.min(...vals);
  const top = PIDS.reduce((b, k) => p[k] > p[b] ? k : b, PIDS[0]);
  const arch = mx - mn < 18 && mn >= 50 ? 'balanced' : top;
  const helped = Object.entries(S.counts).filter(([, n]) => n >= 2).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([id]) => id);
  const tips = [];
  const weakest = PIDS.reduce((b, k) => p[k] < p[b] ? k : b, PIDS[0]);
  if (p[weakest] < 55) tips.push(weakest);
  [['slp', 4], ['str', 5], ['jnk', 4], ['scr', 4]].forEach(([k, lim]) => { if (a[k] >= lim) tips.push(k); });
  return { total, grade, ti, arch, pillarScore: Math.round(pillarScore), vitScore: Math.round(vitScore), sustain: Math.round(sustain), long,
    helped, tips: tips.slice(0, 3), vals, momBest: S.mom.best, rooted: S.rooted.slice(), chains: { ...S.chains }, careActs: S.careActs, quizRight: S.quizRight, quizAsked: S.quizAsked.length };
}

/* ---------- 7-day challenges (pure) ---------- */
const CHAL = Object.fromEntries(D.CHALLENGES.map(c => [c.id, c])), TWIST = Object.fromEntries(D.TWISTS.map(c => [c.id, c]));
function newChallenge(id, seed) {
  const c = CHAL[id]; const C = { v: 5, id, seed: seed >>> 0, rs: seed >>> 0, day: 0, picks: [], cards: [], opts: [], done: false };
  const deck = D.DAYCARDS[c.deck].map(d => d.id);
  for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rnd(C) * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  const tw = c.twists.length > 2 ? [c.twists[Math.floor(rnd(C) * c.twists.length)]] : c.twists.slice();
  const days = deck.slice(0, 7 - tw.length);
  tw.forEach(t => { const at = 1 + Math.floor(rnd(C) * (days.length)); days.splice(at, 0, 'tw:' + t); });
  C.cards = days; C.twist = tw[0];
  C.opts = days.map(() => { const o = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = Math.floor(rnd(C) * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; });
  return C;
}
const dayCard = (C, i) => { const id = C.cards[i]; if (id.startsWith('tw:')) return TWIST[id.slice(3)]; return D.DAYCARDS[CHAL[C.id].deck].find(d => d.id === id); };
function pickDay(C, i) {
  if (C.done) return null; const card = dayCard(C, C.day), o = card.o[C.opts[C.day][i]]; if (!o) return null;
  C.picks.push(o[1]); C.day++; if (C.day >= C.cards.length) { C.done = true; C.result = chalResult(C); } return o[1];
}
function chalResult(C) { const pts = C.picks.reduce((s, v) => s + v, 0); return { pts, max: C.cards.length * 2, stars: pts >= 14 ? 3 : pts >= 12 ? 2 : pts >= D.CHAL_GOAL ? 1 : 0, complete: pts >= D.CHAL_GOAL }; }

root.OYH_ENGINE = { D, PIDS, DAILY, ACCS, HAB, EVT, FACT, QZ, MCODE, inMode, START, rnd, ritOf, monthOf, newGame, startWeek, chooseEvent, unchoose, toggleHabit, habitCost, habitsFor, habitLocked,
  afford, isRooted, coverage, chainsFor, endWeek, answerQuiz, nextWeek, score, longScores, rootBonusOf, newChallenge, dayCard, pickDay, chalResult, CHAL, TWIST, computeVitals };
})(typeof window !== 'undefined' ? window : globalThis);
