/*
 * Page logic for the Respiratory Immunization Calculator, RSV release.
 * Reads the form, calls RSVRules for the recommendation and StateRules for
 * the state block, and renders them. No clinical logic lives here.
 *
 * This release covers RSV antibody only; COVID-19 and influenza will be
 * added in later releases after review.
 *
 * Rules/Calculator Rules.md: one state block under the result (ST1); the RSV
 * season comes from the state where it has published one (T9).
 *
 * Runs entirely in the browser: nothing is sent anywhere. The only thing
 * saved (localStorage, this device) is the chosen state; everything else
 * resets on reload.
 */
(function () {
  'use strict';

  const RSV = window.RSVRules;
  const S = window.StateRules;
  const STATES = window.RESP_STATES || {};
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => [...document.querySelectorAll(sel)];
  const form = $('#calc');
  const resultsEl = $('#results');
  const stateEl = $('#stateBlock');
  const peek = $('#peek');
  const NAME = 'RSV antibody';
  const LB_TO_KG = 0.45359237;

  // ------------------------------------------------------------- helpers
  function todayLocal() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  // Display only: months and days under 2 years, then years and months.
  function ageLabel(a) {
    if (a.months < 24) return `${a.months} mo ${a.days} d`;
    const y = Math.floor(a.months / 12), m = a.months % 12;
    return m ? `${y} y ${m} mo` : `${y} y`;
  }
  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (k === 'class') node.className = v; else if (k === 'text') node.textContent = v; else node.setAttribute(k, v);
    });
    (children || []).forEach((c) => node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
    return node;
  }
  const cite = (text) => el('span', { class: 'cite', text });
  // The state is the one thing kept between sessions (user's choice).
  const STATE_KEY = 'resp-calc-state';
  const saveState = (code) => { try { localStorage.setItem(STATE_KEY, code); } catch (e) { /* storage blocked */ } };
  const savedState = () => { try { return localStorage.getItem(STATE_KEY); } catch (e) { return null; } };
  const checkbox = (name, label, small) => el('label', { class: 'check' }, [el('input', { type: 'checkbox', name }), el('span', null, small ? [label, el('small', { text: small })] : [label])]);

  // -------------------------------------------------------- RSV settings
  // Kept in memory only; a reload restores the defaults.
  let settings = Object.assign({}, RSV.DEFAULT_SETTINGS);
  const isDefaultSettings = (s) => ['seasonStart', 'seasonEnd', 'earlyStart'].every((k) => s[k] === RSV.DEFAULT_SETTINGS[k]);

  function initSettings() {
    const fields = { earlyStart: $('#earlyStart'), seasonStart: $('#seasonStart'), seasonEnd: $('#seasonEnd') };
    const msg = $('#settingsMsg');
    const summary = (s) => `Using custom dates: doses open ${s.earlyStart}, season ${s.seasonStart} to ${s.seasonEnd}.`;
    Object.keys(fields).forEach((k) => { fields[k].value = settings[k]; });
    const apply = () => {
      const next = {};
      Object.keys(fields).forEach((k) => { next[k] = fields[k].value.trim(); });
      if (Object.values(next).every(RSV.validMD)) {
        settings = next;
        msg.textContent = isDefaultSettings(settings) ? 'Using the default dates.' : summary(settings);
        update();
      } else {
        msg.textContent = 'Use MM-DD, for example 10-01.';
      }
    };
    Object.values(fields).forEach((f) => f.addEventListener('change', apply));
    $('#settingsReset').addEventListener('click', () => {
      Object.keys(fields).forEach((k) => { fields[k].value = RSV.DEFAULT_SETTINGS[k]; });
      apply();
    });
    if (!isDefaultSettings(settings)) msg.textContent = summary(settings);
  }

  // ------------------------------------------------------- build the form
  function buildLists() {
    const select = $('#state');
    Object.values(STATES).forEach((s) => select.appendChild(el('option', { value: s.code, text: s.name })));
    const saved = savedState();
    if (saved && STATES[saved]) select.value = saved;
    const county = $('#county');
    if (STATES.FL) S.floridaCounties(STATES.FL).forEach((c) => county.appendChild(el('option', { value: c.county, text: `${c.county} (${c.region})` })));

    RSV.HIGH_RISK.forEach((c) => {
      const item = el('div', { class: 'risk-item' }, [el('label', { class: 'check' }, [el('input', { type: 'checkbox', name: `rsv-${c.key}` }), el('span', null, [c.label, ' ', cite(c.cite.split(' · ')[0])])])]);
      if (c.detail) item.appendChild(el('details', null, [el('summary', { text: 'What counts' }), el('p', { text: c.detail })]));
      $('#rsvRiskList').appendChild(item);
    });
    RSV.RARE_CASES.forEach((c) => $('#rareList').appendChild(checkbox(`rare-${c.key}`, c.label)));
  }

  // ------------------------------------------------------------ read form
  function readInput() {
    const fd = new FormData(form);
    const on = (n) => fd.get(n) === 'on';
    const w = (fd.get('weight') || '').trim();
    const prior = fd.get('priorProduct');
    const shared = {
      visitDate: fd.get('visitDate'), dob: fd.get('dob'), state: fd.get('state') || '', county: fd.get('county') || '',
      insurance: fd.get('insurance') || 'unknown',
    };
    const rsv = {
      visitDate: shared.visitDate, dob: shared.dob,
      weightKg: w === '' ? '' : Number(w) * (fd.get('weightUnit') === 'lb' ? LB_TO_KG : 1),
      lastDose: prior && prior !== 'none' ? { product: prior, date: fd.get('priorDate'), half: on('rsvHalf') } : null,
      // Dose date OR gestational age: only the chosen one is passed.
      maternal: fd.get('maternalBy') === 'ga'
        ? { status: fd.get('maternalStatus') || '', gaWeeks: fd.get('gaWeeks'), gaDays: fd.get('gaDays') }
        : { status: fd.get('maternalStatus') || '', vaccineDate: fd.get('maternalDate') },
      rareCases: Object.fromEntries(RSV.RARE_CASES.map((c) => [c.key, on(`rare-${c.key}`)])),
      highRisk: Object.fromEntries(RSV.HIGH_RISK.map((c) => [c.key, on(`rsv-${c.key}`)])),
      ill: on('ill'),
      allergy: { nirsevimab: on('allergyNir'), clesrovimab: on('allergyCle') },
      antibodyLoss: { had: on('lossHad'), date: fd.get('lossDate') },
    };
    return { shared, rsv };
  }

  // ------------------------------------------------ show relevant parts
  function updateVisibility(input) {
    const visit = RSV.parseDate(input.shared.visitDate);
    const dob = RSV.parseDate(input.shared.dob);
    const age = visit && dob && dob <= visit ? RSV.chronologicAge(dob, visit) : null;
    const m = age ? age.months : null;
    const known = m != null;
    const fd = new FormData(form);

    // Age-based parts (hidden only when the age is known to exclude them).
    $('#secRsv').hidden = known && m >= 20;
    $('#secRisk').hidden = !known || m < 8 || m >= 20;
    $('#maternalBlock').hidden = !known || m >= 8;
    $('#maternalYes').hidden = fd.get('maternalStatus') !== 'yes';
    const byGa = fd.get('maternalBy') === 'ga';
    $('#maternalDateField').hidden = byGa;
    $('#maternalGaField').hidden = !byGa;
    $('#priorDateField').hidden = fd.get('priorProduct') === 'none';
    $('#rsvHalfField').hidden = fd.get('priorProduct') !== 'nirsevimab' || !known || m < 8 || m >= 20;
    $('#lossDateField').hidden = !fd.get('lossHad');
    $('#countyField').hidden = input.shared.state !== 'FL'; // county only sets the RSV season

    const weightHint = $('#weightHint');
    const wk = input.rsv.weightKg;
    if (fd.get('weightUnit') === 'lb' && wk !== '' && !Number.isNaN(wk)) {
      weightHint.textContent = `= ${wk.toFixed(2)} kg`; weightHint.hidden = false;
    } else weightHint.hidden = true;

    const chip = $('#ageChip');
    if (age) {
      const group = m < 8 ? 'first season' : m < 20 ? 'high-risk only' : 'not applicable';
      chip.replaceChildren(el('strong', { text: `Age ${ageLabel(age)}` }), ` · RSV: ${group}`);
      chip.hidden = false;
    } else chip.hidden = true;
    return m;
  }

  // ------------------------------------------------------------- results
  const RSV_EYEBROW = { give: 'Give', schedule: 'Schedule', consider: 'Clinical judgment', defer: 'Defer', 'not-recommended': 'Not recommended', contraindicated: 'Do not give' };
  const NOT_APPLICABLE = ['out-of-scope'];

  function cardModel(r) {
    return {
      status: r.status, eyebrow: RSV_EYEBROW[r.status] || '', headline: r.headline,
      meta: [`Age ${r.ageLabel}`, r.ruleSet === 'A' ? 'First season' : r.ruleSet === 'B' ? 'Second season' : '', `Season ${r.season.label}${r.season.inSeason ? '' : ' (not yet started)'}`].filter(Boolean),
      doses: r.doses.map((d) => {
        const p = RSV.PRODUCTS[d.product];
        return { name: p.brand, sub: p.generic, amount: `${d.dose} IM`, detail: `${d.volume}. ${d.note}` };
      }),
      timing: r.timing, reasons: r.reasons, notes: r.notes,
    };
  }

  function renderCard(r) {
    if (r.status === 'incomplete') {
      return el('div', { class: 'result result-card' }, [el('div', { class: 'waiting' }, [
        el('h2', { text: `${NAME}: needs details` }),
        el('ul', null, r.errors.map((t) => el('li', { text: t }))),
      ])]);
    }
    if (NOT_APPLICABLE.includes(r.status)) {
      return el('div', { class: 'result result-card result-na' }, [el('div', { class: 'result-head' }, [
        el('p', { class: 'eyebrow', text: `${NAME} · Not applicable` }),
        el('h2', { text: r.headline }),
        el('p', { class: 'meta', text: r.reasons.map((x) => x.text).join(' ') }),
      ])]);
    }
    const m = cardModel(r);
    const head = el('div', { class: 'result-head' }, [
      el('p', { class: 'eyebrow', text: `${NAME} · ${m.eyebrow}` }),
      el('h2', { text: m.headline }),
      el('p', { class: 'meta', text: m.meta.join(' · ') }),
    ]);
    const body = el('div', { class: 'result-body' });
    if (m.doses.length) {
      const doses = el('div', { class: 'doses' });
      m.doses.forEach((d, i) => {
        if (i) doses.appendChild(el('p', { class: 'or', text: 'or' }));
        doses.appendChild(el('div', { class: 'dose' }, [
          el('div', { class: 'dose-top' }, [
            el('span', { class: 'dose-name' }, [d.name, ' ', el('span', { class: 'dose-generic', text: `(${d.sub})` })]),
            el('span', { class: 'dose-amount', text: d.amount }),
          ]),
          el('p', { class: 'dose-detail', text: d.detail }),
        ]));
      });
      const heading = m.status === 'schedule' ? (m.doses.length > 1 ? 'When due, give one of' : 'When due, give') : (m.doses.length > 1 ? 'Give one of' : 'Product and dose');
      body.appendChild(el('section', null, [el('h3', { text: heading }), doses]));
    }
    if (m.timing) body.appendChild(el('p', { class: 'timing' }, [m.timing.text, ' ', cite(m.timing.cite)]));
    body.appendChild(el('section', null, [el('h3', { text: 'Why' }), el('ul', { class: 'reasons' }, m.reasons.map((x) => el('li', null, [x.text, ' ', cite(x.cite)])))]));
    if (m.notes.length) {
      body.appendChild(el('section', null, [el('h3', { text: 'Notes' }), el('ul', { class: 'notes' }, m.notes.map((x) => el('li', null, [x.text, ' ', cite(x.cite)])))]));
    }
    return el('div', { class: `result result-card status-${m.status}` }, [head, body]);
  }

  // ------------------------------------------------------------ state block
  function renderState(desc, input) {
    if (!input.shared.state || !STATES[input.shared.state]) {
      stateEl.replaceChildren(el('div', { class: 'state-block state-empty' }, [
        el('div', { class: 'state-head' }, [el('h3', { text: 'State details' })]),
        el('p', { class: 'state-body hint', text: 'Choose a state to see where it can be given, who consents, who pays, and the RSV season.' }),
      ]));
      return;
    }
    if (!desc) { stateEl.replaceChildren(); return; }
    const pos = desc.positions[0];
    const head = el('div', { class: 'state-head' }, [
      el('h3', { text: `In ${desc.name}` }),
      el('span', { class: 'state-meta' }, [
        el('span', { class: `pill-pos ${pos.follows}`, text: `State position: ${pos.label}` }), ' ',
        el('span', { class: `conf ${desc.confidence}`, text: `${desc.confidence} confidence` }), ' · as of Nov 30, 2026',
      ]),
    ]);
    const body = el('div', { class: 'state-body' });
    desc.sections.forEach((sec) => {
      body.appendChild(el('section', { class: 'state-section' }, [
        el('h4', { text: sec.title }),
        el('ul', { class: 'state-items' }, sec.items.map((it) => el('li', { class: it.tone }, [
          it.text,
          ...(it.caveat ? [el('span', { class: 'caveat', text: it.caveat })] : []),
        ]))),
      ]));
    });
    if (pos.text) {
      body.appendChild(el('details', { class: 'state-sources' }, [
        el('summary', { text: 'State position' }),
        el('ul', { class: 'state-notes' }, [el('li', { text: pos.text })]),
      ]));
    }
    if (desc.notes.length) {
      body.appendChild(el('details', { class: 'state-sources' }, [
        el('summary', { text: `Details and caveats (${desc.notes.length})` }),
        el('ul', { class: 'state-notes' }, desc.notes.map((n) => el('li', { text: n.text }))),
      ]));
    }
    if (desc.sources.length) {
      body.appendChild(el('details', { class: 'state-sources' }, [
        el('summary', { text: `Sources (${desc.sources.length})` }),
        el('ol', null, desc.sources.map((s) => el('li', null, [el('a', { href: s.url, target: '_blank', rel: 'noopener', text: s.title || s.url }), `, ${s.date || 'undated'}`]))),
      ]));
    }
    stateEl.replaceChildren(el('div', { class: 'state-block' }, [head, body]));
  }

  // ------------------------------------------------------------ chart note
  // Short by design: one line (result, products). The full reasoning and
  // state details stay on screen, not in the note.
  function shortNote(input, months, r) {
    const visit = RSV.parseDate(input.shared.visitDate);
    const dob = RSV.parseDate(input.shared.dob);
    if (!visit || !dob || months == null || r.status === 'incomplete') return '';
    const head = `Immunizations (AAP 2026–2027), ${RSV.longDate(visit)}, age ${ageLabel(RSV.chronologicAge(dob, visit))}:`;
    if (NOT_APPLICABLE.includes(r.status)) return `${head}\n- ${NAME}: not applicable (${r.headline.replace(/^[^:]*:\s*/, '').toLowerCase()}).`;
    const m = cardModel(r);
    const prods = m.doses.map((d) => `${d.name} (${d.sub}) ${d.amount}`);
    const one = m.doses.length === 1 && m.headline.includes(m.doses[0].name);
    let line = `- ${NAME}: ${m.headline}`;
    if (one) line += `, ${m.doses[0].amount}`;
    else if (prods.length) line += ` — ${prods.join(', or ')}`;
    return `${head}\n${line}.`;
  }

  let lastNote = '';
  function copyText(text, statusEl) {
    const done = () => { statusEl.textContent = 'Copied. Contains age, not name or date of birth.'; };
    const fallback = () => {
      const ta = el('textarea', { readonly: '' });
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { statusEl.textContent = 'Copy failed. Select the text manually.'; }
      ta.remove();
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
  }

  // ---------------------------------------------------------------- update
  function update() {
    const input = readInput();
    const months = updateVisibility(input);
    const state = STATES[input.shared.state];

    const season = state ? S.rsvSeason(state, input.shared.county) : { settings: null };
    let r;
    if (season.needCounty && (months == null || months < 20)) r = { status: 'incomplete', errors: ['Choose the Florida county (Florida sets RSV seasons by region).'] };
    else r = RSV.evaluate(input.rsv, season.settings || settings);

    // Missing dates: one waiting card.
    if (r.status === 'incomplete' && months == null) {
      resultsEl.replaceChildren(el('div', { class: 'result' }, [el('div', { class: 'waiting' }, [
        el('h2', { text: 'Waiting for details' }), el('ul', null, r.errors.map((t) => el('li', { text: t }))),
      ])]));
      renderState(null, input);
      $('#copyRow').hidden = true; peek.className = 'peek'; peek.textContent = 'Waiting for details';
      return;
    }

    resultsEl.replaceChildren(renderCard(r));

    const applicable = r.status !== 'incomplete' && !NOT_APPLICABLE.includes(r.status);
    const desc = state && applicable ? S.describe(state, { ageMonths: months, insurance: input.shared.insurance, county: input.shared.county, aian: input.rsv.highRisk.aian, rsvCdcListed: r.cdcListed,
      rsvEnflonsiaOffered: r.doses ? r.doses.some((d) => d.product === 'clesrovimab') : undefined }) : null;
    renderState(desc, input);

    lastNote = shortNote(input, months, r);
    $('#copyRow').hidden = !lastNote;
    $('#copyStatus').textContent = '';

    peek.className = `peek status-${r.status}`;
    peek.textContent = `RSV: ${r.status === 'incomplete' ? 'needs details' : NOT_APPLICABLE.includes(r.status) ? 'n/a' : RSV_EYEBROW[r.status]}`;
  }

  function watchResult() {
    if (!('IntersectionObserver' in window)) { peek.hidden = false; return; }
    const io = new IntersectionObserver((entries) => { peek.hidden = entries[0].isIntersecting; }, { threshold: 0.05 });
    io.observe(resultsEl);
  }

  // ------------------------------------------------------------------ init
  function init() {
    buildLists();
    initSettings();
    $('#visitDate').value = todayLocal();
    $('#version').textContent = `Rules: ${RSV.RULES_VERSION}. State data as of Nov 30, 2026.`;

    form.addEventListener('input', update);
    form.addEventListener('change', update);
    $('#state').addEventListener('change', (e) => saveState(e.target.value));
    $('#copyBtn').addEventListener('click', () => copyText(lastNote, $('#copyStatus')));
    $('#resetBtn').addEventListener('click', () => {
      const keepState = $('#state').value;
      form.reset();
      $('#state').value = keepState;
      $('#visitDate').value = todayLocal();
      update();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    update();
    watchResult();
  }

  init();
})();
