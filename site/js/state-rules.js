/*
 * State-specific administration, consent, coverage and season details for
 * RSV antibody (RSV release; COVID-19 and influenza come in later releases).
 *
 * Takes one state record (data/states.js) and returns ONE block shown under
 * the result. Doses never depend on the state; the RSV season does
 * (T9). Rule IDs (ST1-ST12, T9) refer to Rules/Calculator Rules.md.
 *
 * Federal rules that apply in every state are added here, not stored per state:
 *   - Vaccines for Children (VFC): eligible infants; Enflonsia (clesrovimab)
 *     first season only.
 *   - ACA: no-cost coverage of CDC-recommended immunizations (Beyfortus
 *     (nirsevimab) since 2023).
 *   - The PREP Act does not cover RSV antibody, so pharmacies have no federal
 *     authority to give it (ST2: give it in the office).
 *
 * Pure functions only. Browser: window.StateRules. Node: module.exports.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.StateRules = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const NAMES = { rsv: 'RSV antibody' };
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function ageText(months) {
    if (months == null) return 'an unknown age';
    if (months < 24) return `${months} months`;
    const y = Math.floor(months / 12);
    return `${y} year${y === 1 ? '' : 's'}`;
  }
  const mdText = (md) => `${MONTHS[+md.slice(0, 2) - 1]} ${+md.slice(3)}`;

  // --------------------------------------------------------------- where
  function where() {
    return [{ tone: 'neutral', text: 'Give it in the office, clinic or birth hospital.' }]; // ST2
  }

  // ------------------------------------------------------------- consent
  function consent(state, ageMonths) {
    // The state's general age for a minor to consent to vaccination.
    const selfAge = (state.consent || {}).selfConsentAge;
    const items = [];
    if (selfAge != null && ageMonths >= selfAge * 12) {
      items.push({ tone: 'neutral', text: `The patient can consent on their own (${state.name}: age ${selfAge} and up).` });
    } else {
      items.push({ tone: 'neutral', text: `A parent or guardian consents${selfAge && selfAge !== 18 ? ` (${state.name}: under ${selfAge})` : ''}.` });
    }
    if (state.rsv.consent && state.rsv.consent.rsvSpecific) items.push({ tone: 'warn', text: state.rsv.consent.rsvSpecific });
    return items;
  }

  // ------------------------------------------------------------ coverage
  // ST6: AI/AN children are VFC-eligible whatever their insurance.
  const VFC_AIAN = { tone: 'good', text: 'American Indian and Alaska Native children are eligible for Vaccines for Children (VFC) whatever their insurance.' };
  // ST9: the ACA rule does not reach grandfathered plans.
  const MOST_PLANS = 'Most private plans (not grandfathered plans), including self-funded employer plans,';

  // cdcListed === false: eligible only through AAP's 2026 second-season
  // additions or the B6 path, not CDC's list (ST10).
  function rsvCoverage(state, insurance, cdcListed, enflonsiaOffered) {
    const c = state.rsv.coverage || {};
    const aapOnly = cdcListed === false;
    const vfcProducts = 'Beyfortus (nirsevimab) in either season; Enflonsia (clesrovimab) in the first season only';
    const vfcCaveat = aapOnly ? 'VFC’s second-season eligibility follows CDC’s list, which does not include this child’s condition; check with the state VFC program.' : undefined;
    if (insurance === 'medicaid' || insurance === 'uninsured') {
      return [{ tone: aapOnly ? 'warn' : 'good', text: `Free through Vaccines for Children (VFC) for ${insurance === 'medicaid' ? 'Medicaid-enrolled' : 'uninsured'} infants: ${vfcProducts}.`, caveat: vfcCaveat }];
    }
    const items = [];
    // Name the products the state actually supplies.
    const supplied = c.supplyProducts || [];
    const PNAME = { nirsevimab: 'Beyfortus (nirsevimab)', clesrovimab: 'Enflonsia (clesrovimab)' };
    if (supplied.length) {
      const what = supplied.length === 2 ? 'RSV antibody (both products)' : PNAME[supplied[0]];
      items.push({ tone: 'good', text: `The antibody itself is free: ${state.name} supplies ${what} for insured infants. The plan still pays the administration fee.`, caveat: c.supplyNote || undefined });
    }
    if (c.privateCoversRsvAb === 'yes') items.push({ tone: 'good', text: c.privateText });
    else if (c.privateCoversRsvAb === 'partial') items.push({ tone: 'warn', text: c.privateText });
    else if (c.privateCoversRsvAb === 'unclear') items.push({ tone: 'neutral', text: c.privateText });
    else items.push({ tone: 'neutral', text: `${state.name} has no state insurance rule for RSV antibody; federal rules apply.` });
    if (aapOnly) {
      items.push({ tone: 'warn', text: 'AAP-recommended but not on CDC’s list: no-cost coverage of Beyfortus (nirsevimab) isn’t guaranteed. Check the plan or state rule.' });
    } else {
      items.push({ tone: 'good', text: `${MOST_PLANS} must cover Beyfortus (nirsevimab) with no cost-sharing (CDC-recommended since 2023).` });
    }
    // ST11: flag Enflonsia unless the state supplies it or its own rule names it.
    const named = supplied.includes('clesrovimab') || c.enflonsiaInStateRule;
    if (!named && enflonsiaOffered !== false) {
      items.push({ tone: 'warn', text: 'Enflonsia (clesrovimab): private no-cost coverage is uncertain because its 2025 federal recommendation is stayed in court. Check the plan.' });
    }
    if (insurance === 'unknown') items.unshift({ tone: 'neutral', text: `If the infant has Medicaid or no insurance, or is American Indian or Alaska Native, it is free through Vaccines for Children (VFC): ${vfcProducts}.`, caveat: vfcCaveat });
    return items;
  }

  // -------------------------------------------------------- RSV season
  // T9: use the state's published season where it has one;
  // Florida by county region. Returns settings for RSVRules, or null to use
  // the clinic's own setting.
  const YEAR_ROUND = { seasonStart: '07-01', seasonEnd: '06-30', earlyStart: '07-01', yearRound: true };
  function monthBefore(md) {
    const m = +md.slice(0, 2);
    return `${String(m === 1 ? 12 : m - 1).padStart(2, '0')}-01`;
  }
  function makeSettings(start, end, open) {
    if (start === '01-01' && end === '12-31') return { settings: YEAR_ROUND, label: 'year-round' };
    const settings = { seasonStart: start, seasonEnd: end, earlyStart: open || monthBefore(start) };
    return { settings, label: `${mdText(start)}–${mdText(end)}${settings.earlyStart !== start ? `, doses from ${mdText(settings.earlyStart)}` : ''}` };
  }

  function floridaCounties(state) {
    const s = state && state.rsvSeason;
    if (!s || !s.regions) return [];
    const list = [];
    s.regions.forEach((r) => (r.counties || []).forEach((c) => list.push({ county: c, region: r.name })));
    return list.sort((a, b) => a.county.localeCompare(b.county));
  }

  function rsvSeason(state, county) {
    const s = state && state.rsvSeason;
    if (!s) return { settings: null };
    if (s.status === 'regional') {
      const region = (s.regions || []).find((r) => (r.counties || []).includes(county));
      if (!region) return { settings: null, needCounty: true, text: `${state.name} sets RSV seasons by region. Choose the county.` };
      const m = makeSettings(region.start, region.end, region.doseOpen);
      return Object.assign(m, { source: 'state', text: `${state.name}, ${region.name} region (${county} County): RSV season ${m.label}. The calculator uses these dates.` });
    }
    const se = s.season || {};
    if ((s.status === 'published-2026-27' || s.status === 'year-round') && se.start && se.end) {
      const m = makeSettings(se.start, se.end, se.doseOpen);
      const isDefault = m.settings.seasonStart === '10-01' && m.settings.seasonEnd === '03-31' && m.settings.earlyStart === '09-01';
      if (isDefault) return { settings: null, text: null };
      return Object.assign(m, { source: 'state', text: `${state.name}'s 2026–2027 RSV antibody season: ${m.label}. The calculator uses these dates.` });
    }
    // Oregon (set by alert each year) and Texas (state-supplied doses only Oct-Mar): show their note.
    if (s.status === 'published-2025-26-only' && (!se.start || se.doseOpen)) return { settings: null, text: s.text };
    return { settings: null, text: null };
  }

  // ------------------------------------------------------------ describe
  const POSITION = { aap: 'Matches AAP', acip: 'Follows CDC/ACIP', own: 'Own guidance', against: 'Recommends against', unknown: 'No stated position' };

  function describe(state, opts) {
    const ageMonths = opts.ageMonths;
    const insurance = opts.insurance || 'unknown';
    const coverage = rsvCoverage(state, insurance, opts.rsvCdcListed, opts.rsvEnflonsiaOffered);
    const sections = [
      { key: 'where', title: 'Where it can be given', items: where() },
      { key: 'consent', title: 'Consent', items: consent(state, ageMonths) },
      { key: 'coverage', title: 'Coverage', items: opts.aian && insurance === 'private' ? [VFC_AIAN].concat(coverage) : coverage },
    ];
    const season = rsvSeason(state, opts.county);
    if (season.text) sections.push({ key: 'season', title: 'RSV season', items: [{ tone: season.source === 'state' ? 'good' : 'neutral', text: season.text }] });

    const rec = state.rsv;
    const pos = rec.position || {};
    const positions = [{ vaccine: 'rsv', name: NAMES.rsv, follows: pos.follows || 'unknown', label: POSITION[pos.follows] || POSITION.unknown, text: pos.text || '' }];
    const confidence = rec.confidence || 'medium';
    const notes = (rec.notes || []).map((n) => ({ vaccine: 'rsv', label: null, text: n }));
    if (rec.hospital && rec.hospital.text) notes.push({ vaccine: 'rsv', label: null, text: `Birth hospital: ${rec.hospital.text}` });
    const seen = new Set();
    const sources = [];
    const add = (s) => { if (s.url && !seen.has(s.url)) { seen.add(s.url); sources.push(s); } };
    Object.values(rec.sources || {}).forEach(add);
    if (state.rsvSeason) Object.values(state.rsvSeason.sources || {}).forEach(add);
    return { code: state.code, name: state.name, asOf: state.asOf, confidence, positions, sections, notes, sources, vaccines: ['rsv'] };
  }

  return { describe, rsvSeason, floridaCounties, ageText, NAMES };
});
