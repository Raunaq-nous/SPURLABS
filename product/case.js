// Mesa Ridge Energy Center: one illustrative project, read by every tool. Money in $M, time in months after FID (31 March 2027).
export const P = { name: 'Mesa Ridge Energy Center', what: '1.2 GW combined-cycle plant', base: 2360, p30: 2524, p50: 2641, p80: 2832, dayCost: 0.67, kw: 1200000 };
export const day = (d) => new Date(Date.UTC(2030, 8, 30) + d * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }); // days after 30 Sep 2030
export const mon = (m) => new Date(Date.UTC(2027, 3 + Math.floor(m), 1)).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
export const usd = (m) => Math.abs(m) >= 1000 ? `$${(m / 1000).toFixed(2)}B` : `$${m % 1 ? m.toFixed(1) : m}M`;
export const M = (m) => `$${Math.round(m).toLocaleString('en-US')}M`;
export const PACK = [
  ['Gas turbine generators (2)', 500, 'Quote Q-114', 'eq'], ['Steam turbine generator', 150, 'Quote Q-117', 'eq'], ['Heat-recovery steam generators (2)', 215, 'Quote Q-121', 'eq'], ['Air-cooled condenser', 125, 'Quote Q-125', 'eq'], ['Balance-of-plant equipment', 170, 'Cost database', 'eq'],
  ['Civil, structural, foundations', 190, 'Cost database', 'in'], ['Piping and mechanical', 200, 'Cost database', 'in'], ['Electrical and controls', 155, 'Cost database', 'in'],
  ['345 kV switchyard and grid', 100, 'Utility study', 'ut'], ['Gas lateral and fuel', 55, 'Pipeline agreement', 'ut'], ['Water and wastewater', 35, 'Cost database', 'ut'],
  ['Engineering and management', 185, '12% of direct', 'ow'], ['Owner’s costs', 110, 'Owner budget', 'ow'], ['Start-up and spares', 60, 'Cost database', 'ow'], ['Escalation', 110, 'Cost index', 'ow']];
export const RISK = [ // name, owner, probability, cost low/likely/high, days low/likely/high, action, mitigation cost
  ['Craft labor shortage', 'Construction Director', .55, 30, 60, 140, 15, 34, 90, 'Regional labor agreement', 3.4, .5], ['Gas turbine price and slot', 'Commercial Director', .45, 20, 45, 110, 0, 0, 22, 'Reservation signed before FID', 1.1, .35],
  ['Heat-recovery factory slips', 'Procurement Director', .35, 15, 30, 70, 22, 45, 112, 'Weekly factory audits', 1.2, .5], ['Late owner scope changes', 'Project Director', .45, 10, 22, 55, 0, 11, 34, 'Design freeze at 60%', .1, .5],
  ['Deeper piling needed', 'Engineering Manager', .4, 12, 25, 60, 10, 22, 56, '24 extra borings', .7, .4], ['Tariffs on imported steel', 'Commercial Director', .3, 10, 25, 70, 0, 0, 15, 'Buy structural steel early', .3, .5],
  ['Controls and first-fire problems', 'Commissioning Manager', .35, 8, 18, 50, 15, 34, 90, 'Factory acceptance tests', 1.1, .45], ['Condenser fabricator default', 'EPC Contract Manager', .1, 25, 60, 150, 45, 90, 225, 'Parent guarantee', .4, .6],
  ['Grid connection late', 'Interconnection Manager', .3, 8, 18, 45, 34, 68, 180, 'Milestone dates in the agreement', .9, .5], ['Condenser rework', 'Quality Manager', .3, 6, 14, 35, 15, 30, 82, 'Shop inspections', .5, .5],
  ['Extreme heat and storms', 'Construction Director', .5, 3, 7, 18, 8, 15, 45, 'Weather allowance', .3, .2], ['Transformer lead time', 'Procurement Director', .25, 5, 12, 30, 30, 68, 150, 'Order at FID', .7, .6],
  ['Gas lateral tie-in late', 'Fuel Supply Manager', .25, 4, 10, 28, 22, 45, 135, 'Fixed tie-in window', .3, .5], ['Air permit appeal', 'Permitting Lead', .2, 5, 12, 30, 22, 56, 135, 'Responses filed early', .5, .4],
  ['Water permit conditions', 'Permitting Lead', .15, 3, 8, 20, 15, 34, 90, 'Municipal water main', .3, .5]];
export const ACT = [ // id, name, start, finish, group
  ['E1', 'Detailed engineering', 0, 13, 'Design'], ['P1', 'Gas turbines made', 0, 15, 'Buy'], ['P2', 'Heat-recovery units made', 0, 14, 'Buy'], ['P3', 'Steam turbine made', 0, 18, 'Buy'], ['P5', 'Transformers made', 0, 21, 'Buy'],
  ['C1', 'Site preparation', 1, 4, 'Build'], ['C2', 'Piling and foundations', 3, 10, 'Build'], ['C3', 'Underground and structures', 6, 15, 'Build'], ['S1', '345 kV switchyard', 10, 22, 'Build'], ['M5', 'Air-cooled condenser', 13, 26, 'Build'], ['M2', 'Heat-recovery units', 14, 27, 'Build'], ['M1', 'Gas turbines set', 15, 24, 'Build'], ['M3', 'Steam turbine set', 18, 28, 'Build'], ['M4', 'Piping', 17, 32, 'Build'], ['E2', 'Electrical and controls', 24, 34, 'Build'],
  ['K1', 'Checks and first fire', 32, 36, 'Start up'], ['K2', 'Tests and handover', 36, 42, 'Start up']];
// the same random draw every time, so every screen agrees
export const rng = (s = 2027) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const tri = (u, a, b, c) => { const f = (b - a) / (c - a || 1); return u < f ? a + Math.sqrt(u * (c - a) * (b - a)) : c - Math.sqrt((1 - u) * (c - a) * (c - b)); };
const memo = {};
export const simulate = (off = []) => { const k = off.join(); if (memo[k]) return memo[k]; const r = rng(), cost = [], days = []; for (let i = 0; i < 4000; i++) { let c = P.base, d = 0, acc = 0; const n = Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.2832 * r()); acc = 68 + 62 * n; RISK.forEach((x, j) => { const a = r(), b = r(), q = r(), cut = off.includes(j) ? x[11] : 1; if (a < x[2] * cut) { c += tri(b, x[3], x[4], x[5]); d = Math.max(d, 0) + tri(q, x[6], x[7], x[8]) * (j % 3 ? .42 : .8); } }); const w = 5 + 24 * r(); d += w; cost.push(c + acc + d * .31 + off.reduce((s, j) => s + RISK[j][10], 0)); days.push(d); } cost.sort((a, b) => a - b); days.sort((a, b) => a - b); return (memo[k] = { cost, days, at: (L, p) => L[Math.floor(p * L.length)] }); };
export const cdf = [[.05, 2314], [.1, 2347], [.3, 2524], [.5, 2641], [.7, 2748], [.8, 2832], [.9, 2894], [.95, 2915]], cdfDays = [[.05, -103], [.1, -63], [.3, 2], [.5, 67], [.7, 141], [.8, 171], [.9, 208], [.95, 226]];
export const read = (t, p) => { if (p <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (p <= t[i][0]) { const [a, x] = t[i - 1], [b, y] = t[i]; return x + (y - x) * (p - a) / (b - a); } return t[t.length - 1][1]; };
