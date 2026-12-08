/*
 * RSV monoclonal antibody eligibility rules.
 *
 * Source of truth: Rules/Calculator Rules.md (Part 1: RSV antibody), which
 * states every rule applied here with its basis: the AAP 2026 policy statement
 * (doi:10.1542/peds.2026-079047, prepublication), its technical report, the AAP
 * RSV FAQ (10/06/2026), the AAP Visual Guide (Sep 3, 2026), the FDA labels for
 * Beyfortus (6/2026) and Enflonsia (6/2025), ACOG, and the clinic's decisions
 * (Nov 2026). Rule IDs (A2, B2.3, S1, T8...) in the citations below refer to
 * that document.
 *
 * Products are always named Brand (generic), eg "Beyfortus (nirsevimab)".
 *
 * Pure functions only: no DOM, no network, no storage. Works in the browser
 * (window.RSVRules) and in Node (module.exports) for tests.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RSVRules = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const RULES_VERSION = 'AAP 2026 RSV policy statement (prepublication) with clinic decisions of Nov 2026';
  // earlyStart: first day doses count as "shortly before" the season (T8).
  const DEFAULT_SETTINGS = { seasonStart: '10-01', seasonEnd: '03-31', earlyStart: '09-01' };

  // ---------------------------------------------------------------- dates
  // All dates are UTC midnights so day arithmetic never shifts with time zones.

  function parseDate(s) {
    if (!s) return null;
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s).trim());
    if (!m) return null;
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    return d.getUTCMonth() === +m[2] - 1 ? d : null;
  }

  function isoDate(d) {
    return d.toISOString().slice(0, 10);
  }

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function longDate(d) {
    return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
  }

  function daysInMonth(y, m) {
    return new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  }

  // Calendar months, clamped to the end of short months (Jan 31 + 1 = Feb 28/29).
  function addMonths(d, n) {
    const total = d.getUTCMonth() + n;
    const y = d.getUTCFullYear() + Math.floor(total / 12);
    const m = ((total % 12) + 12) % 12;
    return new Date(Date.UTC(y, m, Math.min(d.getUTCDate(), daysInMonth(y, m))));
  }

  function addDays(d, n) {
    return new Date(d.getTime() + n * 86400000);
  }

  function daysBetween(a, b) {
    return Math.round((b - a) / 86400000);
  }

  // Chronologic age in whole months plus leftover days. Ages are never
  // corrected for prematurity (policy p.5).
  function chronologicAge(dob, on) {
    let months = (on.getUTCFullYear() - dob.getUTCFullYear()) * 12 + on.getUTCMonth() - dob.getUTCMonth();
    while (months > 0 && addMonths(dob, months) > on) months--;
    while (addMonths(dob, months + 1) <= on) months++;
    return { months, days: daysBetween(addMonths(dob, months), on) };
  }

  function ageLabel(a) {
    return `${a.months} mo ${a.days} d`;
  }

  // --------------------------------------------------------------- season
  // The administration window defaults to Oct 1 - Mar 31 (T1) and is a
  // setting because health departments may change it (T2).

  function mdDate(year, md) {
    const [mm, dd] = md.split('-').map(Number);
    return new Date(Date.UTC(year, mm - 1, Math.min(dd, daysInMonth(year, mm - 1))));
  }

  function validMD(md) {
    const m = /^(\d{2})-(\d{2})$/.exec(md || '');
    return !!m && +m[1] >= 1 && +m[1] <= 12 && +m[2] >= 1 && +m[2] <= 31;
  }

  // Returns the season a date belongs to: the one it falls in, or, between
  // seasons, the next one. Seasons are indexed by the year they start.
  // `early` is when doses open "shortly before" the season (T5, T8),
  // never later than the season start.
  function seasonOf(date, settings) {
    const { seasonStart, seasonEnd, earlyStart } = settings;
    const y = date.getUTCFullYear();
    const spansNewYear = seasonEnd < seasonStart;
    let index, inSeason;
    if (spansNewYear) {
      if (date >= mdDate(y, seasonStart)) { index = y; inSeason = true; }
      else if (date <= mdDate(y, seasonEnd)) { index = y - 1; inSeason = true; }
      else { index = y; inSeason = false; }
    } else if (date < mdDate(y, seasonStart)) { index = y; inSeason = false; }
    else if (date <= mdDate(y, seasonEnd)) { index = y; inSeason = true; }
    else { index = y + 1; inSeason = false; }
    const start = mdDate(index, seasonStart);
    const early = earlyStart ? mdDate(index, earlyStart) : start;
    return {
      index,
      inSeason,
      start,
      end: mdDate(spansNewYear ? index + 1 : index, seasonEnd),
      early: early > start ? start : early,
    };
  }

  function seasonLabel(s) {
    const a = s.start.getUTCFullYear(), b = s.end.getUTCFullYear();
    return a === b ? String(a) : `${a}–${b}`;
  }

  // ------------------------------------------------------------- products

  const PRODUCTS = {
    nirsevimab: { brand: 'Beyfortus', generic: 'nirsevimab' },
    clesrovimab: { brand: 'Enflonsia', generic: 'clesrovimab' },
  };
  const MATERNAL_VACCINE = 'Abrysvo (RSVpreF)';

  function productLabel(key) {
    const p = PRODUCTS[key];
    return `${p.brand} (${p.generic})`;
  }

  const LABEL_CITE = {
    nirsevimab: 'Beyfortus (nirsevimab) FDA label',
    clesrovimab: 'Enflonsia (clesrovimab) FDA label',
  };

  function nirsevimabFirstSeason(weightKg) {
    const base = { product: 'nirsevimab', cite: LABEL_CITE.nirsevimab };
    if (weightKg == null) {
      return Object.assign(base, {
        dose: '50 mg or 100 mg',
        volume: '50 mg if less than 5 kg (0.5 mL); 100 mg if 5 kg or more (1 mL)',
        note: 'Enter weight to pick the dose.',
      });
    }
    return weightKg < 5
      ? Object.assign(base, { dose: '50 mg', volume: 'one 50 mg/0.5 mL syringe', note: 'Weight less than 5 kg.' })
      : Object.assign(base, { dose: '100 mg', volume: 'one 100 mg/1 mL syringe', note: 'Weight 5 kg or more.' });
  }

  function clesrovimabDose(note) {
    return {
      product: 'clesrovimab', dose: '105 mg', volume: 'one 105 mg/0.7 mL syringe',
      note: note || 'Any weight. First season only.', cite: LABEL_CITE.clesrovimab,
    };
  }

  function firstSeasonDoses(weightKg) {
    return [nirsevimabFirstSeason(weightKg), clesrovimabDose()];
  }

  function secondSeasonDoses() {
    return [{
      product: 'nirsevimab', dose: '200 mg', volume: 'two 100 mg/1 mL syringes at the same visit',
      note: 'Any weight. The only product indicated in the second season.',
      cite: `${LABEL_CITE.nirsevimab}; policy p.7`,
    }];
  }

  // ------------------------------------------------------- criteria lists

  // Second-season high-risk criteria (B2), with technical-report detail.
  const HIGH_RISK = [
    { key: 'preterm', label: 'Born before 32 weeks 0 days gestation',
      detail: 'Regardless of any need for medication or other support.',
      cite: 'B2.1 · policy p.5' },
    { key: 'cld', label: 'Chronic lung disease needing support in the 6 months before this season',
      detail: 'From prematurity or another significant neonatal condition (eg, meconium aspiration, congenital diaphragmatic hernia), with chronic corticosteroids, diuretics or supplemental oxygen at any time in the 6 months before the second season started.',
      cite: 'B2.2 · policy p.5–6' },
    { key: 'chd', label: 'Hemodynamically significant congenital heart disease',
      detail: 'Counts: acyanotic disease on heart-failure medication and needing cardiac surgery; moderate to severe pulmonary hypertension. Does not count on its own: secundum ASD, small VSD, pulmonic stenosis, uncomplicated aortic stenosis, mild coarctation, PDA, lesions fully corrected by surgery (unless still on heart-failure medication), mild untreated cardiomyopathy. Cyanotic defects or treated cardiomyopathy: decide with pediatric cardiology.',
      cite: 'B2.3 · policy p.6; technical report p.14' },
    { key: 'pulmNeuro', label: 'Anatomic pulmonary abnormality or neuromuscular disorder',
      detail: 'Neuromuscular: any neurologic condition, hypoxic-ischemic encephalopathy sequelae, traumatic brain injury, metabolic disorders with neuromuscular involvement, degenerative CNS disease, muscular dystrophy, neural tube defect, motor neuron disease, epilepsy or recurrent seizures. Pulmonary: conditions that impair clearing secretions, such as ineffective cough, recurrent reflux, pulmonary malformation, tracheoesophageal fistula, upper airway conditions, tracheostomy.',
      cite: 'B2.4 · policy p.6; technical report p.14–15' },
    { key: 'immuno', label: 'Severe immunocompromise',
      detail: 'Hematopoietic cell or solid organ transplant, primary immunodeficiency, chemotherapy.',
      cite: 'B2.5 · policy p.6; technical report p.16' },
    { key: 'chromosomal', label: 'Down syndrome or other chromosomal difference',
      detail: 'Includes other trisomies or chromosomal differences that impair airway clearance or immune function.',
      cite: 'B2.6 · policy p.6; technical report p.18' },
    { key: 'cf', label: 'Cystic fibrosis with severe lung disease or poor growth',
      detail: 'Hospitalized for a pulmonary exacerbation in the first year after birth, chest imaging abnormalities that persist when stable, or weight-for-length below the 10th percentile. Cystic fibrosis without these does not count.',
      cite: 'B2.7 · policy p.6; technical report p.19' },
    { key: 'aian', label: 'American Indian or Alaska Native', detail: '',
      cite: 'B2.8 · policy p.6' },
  ];

  // Second-season groups on CDC's list (ST10); the other four are AAP 2026 additions.
  const CDC_LISTED = ['cld', 'immuno', 'cf', 'aian'];

  // Rare reasons to immunize an infant protected by the parent's vaccine (S5).
  // Antibody-depleting procedures are asked separately because S1 makes them
  // a recommendation, not a judgment call (S7).
  const RARE_CASES = [
    { key: 'parentResponse', label: 'Parent may not have mounted an adequate response (eg, immunocompromising condition)' },
    { key: 'parentTransfer', label: 'Parent has a condition that reduces antibody transfer across the placenta (eg, HIV infection)' },
    { key: 'infantRisk', label: 'Infant at substantially increased risk (eg, hemodynamically significant heart disease, ICU stay needing oxygen at discharge)' },
  ];

  // ------------------------------------------------------------ maternal

  // A8: the parent's vaccine counts only within the seasonal vaccination
  // window: September 1-March 1 for the default Oct-Mar season (AAP schedule
  // p.13), otherwise the month before the season starts through the 1st of the
  // season's last month. Year-round seasons have no limit.
  function maternalWindow(settings) {
    if (!settings || settings.yearRound) return null;
    const start = +settings.seasonStart.slice(0, 2);
    return { start: `${String(start === 1 ? 12 : start - 1).padStart(2, '0')}-01`, end: `${settings.seasonEnd.slice(0, 2)}-01` };
  }
  const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const mdLong = (md) => `${MONTH_NAMES[+md.slice(0, 2) - 1]} ${+md.slice(3)}`;
  function inWindow(d, w) {
    const md = isoDate(d).slice(5);
    return w.start <= w.end ? md >= w.start && md <= w.end : md >= w.start || md <= w.end;
  }

  // Rule set A: is the infant protected by the birthing parent's vaccine?
  // Returns protected: true | false, or judgment: true when the vaccine was
  // given outside ACOG's gestational window (A7) or outside the seasonal
  // vaccination window (A8).
  function assessMaternal(m, dob, settings) {
    if (!m || !m.status) {
      return { missing: `Did the birthing parent receive ${MATERNAL_VACCINE} during this pregnancy?` };
    }
    if (m.status === 'no') {
      return { protected: false, text: `Birthing parent did not receive ${MATERNAL_VACCINE} during this pregnancy.`, cite: 'A2 · policy p.5' };
    }
    if (m.status === 'unknown') {
      return { protected: false, text: `Whether the birthing parent received ${MATERNAL_VACCINE} is unknown.`, cite: 'A2 · policy p.5' };
    }
    // Either the dose date or the gestational age at the dose is enough
    // (A6, clinic decision, Nov 30, 2026); each is checked against its own criteria,
    // and both are checked when both are entered.
    const vd = parseDate(m.vaccineDate);
    const weeks = m.gaWeeks === '' || m.gaWeeks == null || Number.isNaN(Number(m.gaWeeks)) ? null : Number(m.gaWeeks);
    const gaDays = weeks == null ? 0 : Number(m.gaDays) || 0;
    if (!vd && weeks == null) {
      return { missing: `Enter the date of the parent's ${MATERNAL_VACCINE} dose or the gestational age at the dose.` };
    }
    let days = null;
    if (vd) {
      if (vd > dob) return { error: "The parent's vaccine date is after the date of birth." };
      days = daysBetween(vd, dob);
      // Sanity checks (A9; not from AAP or a clinician): a dose this long before birth, or one that
      // implies birth after 44 weeks, cannot be from this pregnancy.
      if (days > 300) return { error: `The parent's ${MATERNAL_VACCINE} date is ${days} days before birth, so it can't be from this pregnancy. Check the year.` };
      if (weeks != null && weeks * 7 + gaDays + days > 44 * 7) {
        return { error: `The gestational age at the parent's ${MATERNAL_VACCINE} dose plus ${days} days to birth would mean birth after 44 weeks. Check the dates.` };
      }
      if (days < 14) {
        return { protected: false, text: `Born ${days} day${days === 1 ? '' : 's'} after the parent's ${MATERNAL_VACCINE} dose; at least 14 are needed.`, cite: 'A2 · policy p.5' };
      }
    }
    const before = days == null ? '' : `, ${days} days before birth`;
    const win = maternalWindow(settings);
    if (vd && win && !inWindow(vd, win)) {
      return {
        protected: false,
        judgment: true,
        text: `Parent's ${MATERNAL_VACCINE} dose was given on ${longDate(vd)}, outside the ${mdLong(win.start)}–${mdLong(win.end)} vaccination window${before}. The policy counts only vaccination given per ACOG guidance.`,
        cite: 'A2, A8 · policy p.5; AAP schedule p.13',
      };
    }
    if (weeks != null) {
      const total = weeks * 7 + gaDays;
      if (total < 32 * 7 || total > 36 * 7 + 6) {
        return {
          protected: false,
          judgment: true,
          text: `Parent's ${MATERNAL_VACCINE} dose was given at ${weeks} weeks ${gaDays} days, outside ACOG's 32 0/7 to 36 6/7 week window${before}. The policy counts only vaccination given per ACOG guidance.`,
          cite: 'A2, A5, A7 · policy p.5; ACOG FAQ',
        };
      }
    }
    const confirm = vd ? null : `Dose date not entered: confirm it was at least 14 days before birth${win ? ` and between ${mdLong(win.start)} and ${mdLong(win.end)}` : ''}.`;
    return {
      protected: true,
      gaChecked: weeks != null,
      dateChecked: !!vd,
      confirm,
      text: `Parent received ${MATERNAL_VACCINE} in this pregnancy${weeks != null ? ` at ${weeks} weeks ${gaDays} days` : ''}${before}.`,
      cite: 'A3 · policy p.10',
    };
  }

  // -------------------------------------------------------------- engine

  const ACTIONABLE = ['give', 'consider', 'defer'];

  function evaluate(input, settingsIn) {
    const settings = Object.assign({}, DEFAULT_SETTINGS, settingsIn || {});
    if (!validMD(settings.seasonStart) || !validMD(settings.seasonEnd) || !validMD(settings.earlyStart)) {
      return { status: 'incomplete', errors: ['Season dates in Settings are not valid (use MM-DD).'] };
    }

    const errors = [];
    const missing = [];
    const visit = parseDate(input.visitDate);
    const dob = parseDate(input.dob);
    if (!visit) missing.push('Enter the visit date.');
    if (!dob) missing.push('Enter the date of birth.');
    if (visit && dob && dob > visit) errors.push('The date of birth is after the visit date.');

    let weightKg = input.weightKg === '' || input.weightKg == null ? null : Number(input.weightKg);
    if (weightKg != null && (Number.isNaN(weightKg) || weightKg <= 0 || weightKg > 40)) {
      errors.push('Weight looks wrong; check the number and the unit.');
      weightKg = null;
    }

    let priorDose = null;
    if (input.lastDose && input.lastDose.product) {
      const d = parseDate(input.lastDose.date);
      if (!d) missing.push('Enter the date of the last RSV antibody dose.');
      else if (dob && d < dob) errors.push('The last dose date is before the date of birth.');
      else if (visit && d > visit) errors.push('The last dose date is after the visit date.');
      else priorDose = { product: input.lastDose.product, date: d, half: !!input.lastDose.half };
    }

    if (errors.length || !visit || !dob) {
      return { status: 'incomplete', errors: errors.concat(missing) };
    }

    const age = chronologicAge(dob, visit);
    const under8 = visit < addMonths(dob, 8);
    const under20 = visit < addMonths(dob, 20);
    const visitSeason = seasonOf(visit, settings);
    const birthSeason = seasonOf(dob, settings);
    // Year-round regions (Hawaii, southeast Florida; T9, T10) have no
    // season boundary: under 8 months is the first season, 8-19 months the second.
    const yearRound = !!settings.yearRound;
    const seasonNumber = yearRound ? (under8 ? 1 : 2) : visitSeason.index - birthSeason.index + 1;
    // Year-round: a dose at 8 months or older, or any dose in the last 6 months,
    // covers the child (T10; not from AAP or a clinician, AAP defines no season here).
    const doseThisSeason = !!priorDose && (yearRound
      ? (under8 || priorDose.date >= addMonths(dob, 8) || daysBetween(priorDose.date, visit) < 183)
      : seasonOf(priorDose.date, settings).index === visitSeason.index);
    const beforeWindow = !visitSeason.inSeason && visit < visitSeason.early;
    const shortlyBefore = !visitSeason.inSeason && visit >= visitSeason.early;

    const r = {
      status: null,
      headline: '',
      ruleSet: null,
      age,
      ageLabel: ageLabel(age),
      season: {
        number: seasonNumber,
        label: yearRound ? 'year-round' : seasonLabel(visitSeason),
        inSeason: visitSeason.inSeason,
        start: isoDate(visitSeason.start),
        end: isoDate(visitSeason.end),
        early: isoDate(visitSeason.early),
      },
      doses: [],
      reasons: [],
      notes: [],
      timing: null,
      errors: [],
      rulesVersion: RULES_VERSION,
    };
    const reason = (text, cite) => r.reasons.push({ text, cite });
    const note = (text, cite) => r.notes.push({ text, cite });
    const set = (status, headline) => { r.status = status; r.headline = headline; };

    // ---- Age gate
    if (!under20) {
      set('out-of-scope', 'Not covered: 20 months or older');
      reason(`Chronologic age ${r.ageLabel}. The policy covers children through 19 months; the AAP FAQ says RSV antibody is not recommended at 20 months or older.`, 'B1 · policy p.5; AAP FAQ');
      return r;
    }

    let maternal = null;

    if (under8) {
      // ---- Rule set A: first season
      r.ruleSet = 'A';
      let proceed = true;

      if (seasonNumber >= 2) {
        // Born late in an earlier season and still under 8 months (A11, AAP FAQ).
        if (priorDose) {
          set('not-recommended', 'Not recommended: already immunized after birth');
          reason('Born late in an earlier season and already given an RSV antibody dose. A healthy infant gets no second dose before 8 months.', 'A4, A11 · policy p.7; AAP FAQ');
          note('If the infant is at high risk of severe RSV disease, a second dose is a clinical judgment the policy does not address.', 'A11 · AAP FAQ');
          proceed = false;
        } else {
          reason('Born late in an earlier season, never immunized, and still under 8 months: one dose at first-season dosing.', 'A11 · AAP FAQ');
        }
      }

      if (proceed && doseThisSeason) {
        set('not-recommended', 'Not recommended: already immunized this season');
        reason(`Already given ${productLabel(priorDose.product)} on ${longDate(priorDose.date)}. One dose covers the season.`, 'A4 · policy p.7');
        proceed = false;
      }

      if (proceed) {
        maternal = assessMaternal(input.maternal, dob, settings);
        if (maternal.error) return { status: 'incomplete', errors: [maternal.error] };
        if (maternal.missing) return { status: 'incomplete', errors: [maternal.missing], ruleSet: 'A', ageLabel: r.ageLabel };

        reason(`Chronologic age ${r.ageLabel}: under 8 months, ${seasonNumber === 1 ? 'born during or entering the first RSV season' : 'still eligible for one first-season dose'}.`, 'A1 · policy p.5');
        if (maternal.judgment) {
          set('consider', 'Clinical judgment: parent vaccinated outside the ACOG window');
          reason(maternal.text, maternal.cite);
          r.doses = firstSeasonDoses(weightKg);
          if (!/vaccination window/.test(maternal.text)) note('The AAP Visual Guide does not ask gestational age and would call this "generally not recommended".', 'AAP Visual Guide');
        } else if (!maternal.protected) {
          set('give', 'Immunize: one dose');
          reason(maternal.text, maternal.cite);
          r.doses = firstSeasonDoses(weightKg);
        } else {
          reason(maternal.text, maternal.cite);
          if (!maternal.gaChecked) {
            note("Gestational age at the parent's vaccine was not entered. Confirm it was 32 0/7 to 36 6/7 weeks.", 'A5, A6 · ACOG FAQ');
          }
          if (maternal.confirm) note(maternal.confirm, 'A2, A6, A8 · policy p.5');
          const rare = RARE_CASES.filter(c => input.rareCases && input.rareCases[c.key]);
          if (rare.length) {
            set('consider', 'Consider immunizing: clinical judgment');
            reason('Protected by the parent’s vaccine, so immunization is usually not needed, but the policy allows it on clinical judgment when:', 'A3, S5 · policy p.10–11');
            rare.forEach(c => reason(c.label, 'S5 · policy p.10–11'));
            r.doses = firstSeasonDoses(weightKg);
          } else {
            set('not-recommended', 'Not needed: protected by the parent’s vaccine');
            reason(`Immunization is not needed for most infants whose parent received ${MATERNAL_VACCINE} 14 or more days before birth.`, 'A3, A10 · policy p.10');
          }
        }
      }
    } else {
      // ---- Rule set B: second season (8 through 19 months)
      r.ruleSet = 'B';
      const met = HIGH_RISK.filter(c => input.highRisk && input.highRisk[c.key]);
      reason(`Chronologic age ${r.ageLabel}: 8 through 19 months.`, 'B1 · policy p.5');

      if (!met.length) {
        if (seasonNumber === 1) {
          set('not-recommended', 'Not eligible: turned 8 months without a dose');
          reason('Reached 8 months during the first season without a dose and meets no high-risk criterion. Healthy infants are eligible only before 8 months.', 'B6 · AAP FAQ');
        } else {
          set('not-recommended', 'Not recommended: no high-risk condition');
          reason('No high-risk criterion selected. Only high-risk children are immunized in the second season.', 'B4 · policy p.7');
        }
      }
      // ST10: is the child on CDC's second-season list? AAP's 2026
      // additions (and the B6 path) are not, so ACA no-cost coverage
      // isn't guaranteed for them.
      r.cdcListed = seasonNumber !== 1 && met.some((c) => CDC_LISTED.includes(c.key));
      if (!met.length) {
        // handled above
      } else if (doseThisSeason && priorDose.half && priorDose.product === 'nirsevimab' && priorDose.date >= addMonths(dob, 8)) {
        // B8: only 100 mg of the 200 mg second-season dose was given.
        set('give', 'Give the missing half dose');
        reason(`Only 100 mg of ${productLabel('nirsevimab')} was given on ${longDate(priorDose.date)}. Give the other 100 mg as soon as possible.`, 'B8 · AAP FAQ');
        r.doses = [{ product: 'nirsevimab', dose: '100 mg', volume: 'one 100 mg/1 mL syringe', note: 'Completes the 200 mg second-season dose.', cite: LABEL_CITE.nirsevimab }];
      } else if (doseThisSeason) {
        set('not-recommended', 'Not recommended: already immunized this season');
        reason(`Already given ${productLabel(priorDose.product)} on ${longDate(priorDose.date)}. One dose covers the season.`, 'B5 · policy p.7');
        if (yearRound) note('Year-round region: a dose in the last 6 months, or any dose at 8 months or older, is treated as covering the child. This is not from AAP or a clinician; AAP defines no season here.', 'T10');
      } else if (seasonNumber === 1) {
        // Turned 8 months during the first season without a dose (B6:
        // follow the AAP Visual Guide, which goes by age alone).
        set('give', 'Immunize: one dose (high risk, 8 months or older)');
        met.forEach(c => reason(c.label, c.cite));
        reason('Reached 8 months during the first season without a dose. The AAP FAQ and Visual Guide recommend immunizing high-risk children 8 through 19 months.', 'B6 · AAP FAQ; AAP Visual Guide');
        r.doses = secondSeasonDoses().map(d => Object.assign(d, {
          note: `Any weight. ${productLabel('clesrovimab')} is not recommended at 8 months or older.`,
          cite: 'B6, P4 · AAP Visual Guide; AAP FAQ',
        }));
        note(`The ${LABEL_CITE.nirsevimab} writes the 200 mg dose for the second season; the AAP Visual Guide applies it to all high-risk children 8 through 19 months.`, 'B6 · AAP Visual Guide');
      } else {
        set('give', 'Immunize: one second-season dose');
        met.forEach(c => reason(c.label, c.cite));
        reason('Applies whatever the parent’s vaccine status or any first-season dose.', 'B3 · policy p.5');
        r.doses = secondSeasonDoses();
        if (seasonNumber >= 3) {
          note('Counting the season of birth, this is the child’s third season. The policy’s age range (8 through 19 months) still covers the child.', 'B1, B7 · policy p.5');
        }
      }
    }

    // ---- S1: repeat dose after antibody-depleting procedure
    const loss = input.antibodyLoss;
    if (loss && loss.had) {
      const ld = parseDate(loss.date);
      if (!ld) return { status: 'incomplete', errors: ['Enter the date of the bypass, ECMO, plasmapheresis or exchange transfusion.'] };
      if (ld > visit) return { status: 'incomplete', errors: ['The procedure date is after the visit date.'] };

      // S8: the repeat dose applies whenever the procedure followed the
      // last dose, not only within the same season (policy p.10; label 2.1).
      // In the second season a high-risk child gets the full 200 mg dose anyway.
      if (priorDose && ld >= priorDose.date && (doseThisSeason || r.ruleSet === 'A')) {
        const gap = daysBetween(priorDose.date, ld);
        const firstSeasonDose = priorDose.date < addMonths(dob, 8);
        let dose;
        if (priorDose.product === 'clesrovimab') {
          dose = clesrovimabDose('Additional 105 mg once the infant is stable after surgery.');
        } else if (firstSeasonDose) {
          dose = gap <= 90
            ? Object.assign(nirsevimabFirstSeason(weightKg), { note: `Procedure ${gap} days after the last dose (within 90): weight-based dose.` })
            : { product: 'nirsevimab', dose: '50 mg', volume: 'one 50 mg/0.5 mL syringe', note: `Procedure ${gap} days after the last dose (more than 90): 50 mg at any weight.`, cite: LABEL_CITE.nirsevimab };
        } else {
          dose = gap <= 90
            ? { product: 'nirsevimab', dose: '200 mg', volume: 'two 100 mg/1 mL syringes', note: `Procedure ${gap} days after the last dose (within 90): 200 mg at any weight.`, cite: LABEL_CITE.nirsevimab }
            : { product: 'nirsevimab', dose: '100 mg', volume: 'one 100 mg/1 mL syringe', note: `Procedure ${gap} days after the last dose (more than 90): 100 mg at any weight.`, cite: LABEL_CITE.nirsevimab };
        }
        set('give', 'Give a repeat dose');
        r.reasons = [];
        reason(`Antibody-depleting procedure on ${longDate(ld)} after the ${productLabel(priorDose.product)} dose on ${longDate(priorDose.date)}. A repeat dose is recommended once the child is stable.`, 'S1 · policy p.10');
        r.doses = [dose];
        note('The FDA labels name cardiopulmonary bypass; ECMO, plasmapheresis and exchange transfusion come from the AAP policy.', 'S1, S5, S9 · policy p.10–11; FDA labels');
      } else if (r.ruleSet === 'A' && maternal && (maternal.protected || maternal.judgment) && ld >= dob) {
        set('give', 'Immunize: maternal antibodies likely lost');
        reason(`Antibody-depleting procedure on ${longDate(ld)} after birth to a parent who received ${MATERNAL_VACCINE}. A dose is recommended.`, 'S1, S7 · policy p.10');
        r.doses = firstSeasonDoses(weightKg);
        note('The AAP Visual Guide and the policy’s rare-cases list call this "may be considered"; the policy’s repeat-dose section says a dose is recommended.', 'S5, S7 · policy p.10–11; AAP Visual Guide');
      }
    }

    // ---- S4: contraindication by product
    const allergy = input.allergy || {};
    if (r.doses.length && (allergy.nirsevimab || allergy.clesrovimab)) {
      const removed = r.doses.filter(d => allergy[d.product]);
      r.doses = r.doses.filter(d => !allergy[d.product]);
      if (removed.length && !r.doses.length) {
        set('contraindicated', 'Do not give: contraindicated');
        reason(`History of a severe allergic reaction to ${removed.map(d => productLabel(d.product)).join(' and ')} or its components.`, 'S4 · policy p.11');
      } else if (removed.length) {
        note(`${removed.map(d => productLabel(d.product)).join(' and ')} removed: history of a severe allergic reaction.`, 'S4 · policy p.11');
      }
    }

    // ---- S3: defer for moderate or severe illness
    if (ACTIONABLE.includes(r.status) && input.ill) {
      set('defer', 'Defer until the acute illness improves');
      reason('Moderately or severely ill (with or without fever, including current RSV). Give once symptoms improve.', 'S3 · policy p.9');
    }

    // ---- Timing (T3-T5, T8)
    if (ACTIONABLE.includes(r.status)) {
      const early = visitSeason.early;
      const agesOut = r.ruleSet === 'A' ? addMonths(dob, 8) : addMonths(dob, 20);
      const limit = r.ruleSet === 'A' ? '8 months' : '20 months';
      const latest = agesOut <= visitSeason.end ? ` and no later than ${longDate(addDays(agesOut, -1))}, the day before the child turns ${limit}` : '';

      if (beforeWindow) {
        if (agesOut <= early) {
          // Waiting would mean no dose at all this season.
          if (r.status === 'give') set('consider', `Clinical judgment: turns ${limit} before doses open`);
          reason(`Turns ${limit} on ${longDate(agesOut)}, before doses open on ${longDate(early)}. Waiting means no dose; a dose now is a clinical judgment (eg, travel, concern about follow-up).`, 'T3 · policy p.8; AAP FAQ');
        } else {
          if (r.status === 'give') set('schedule', `Eligible: give from ${longDate(early)}`);
          r.timing = {
            text: `Before the RSV season (starts ${longDate(visitSeason.start)}). Give from ${longDate(early)}${latest}. A dose now is a clinical judgment (eg, travel, concern about follow-up).`,
            cite: 'T3, T5, T8 · policy p.8; AAP Visual Guide',
          };
        }
      } else if (shortlyBefore) {
        r.timing = {
          text: `Shortly before the RSV season (starts ${longDate(visitSeason.start)}): give now${latest}.`,
          cite: 'T5, T8 · policy p.8',
        };
      } else if (r.ruleSet === 'A' && (yearRound || (birthSeason.index === visitSeason.index && birthSeason.inSeason)) && age.months === 0) {
        // T11: "first week" text only during the first week of life.
        r.timing = daysBetween(dob, visit) <= 7
          ? { text: 'Born during the season: give in the first week of life, ideally before discharge from the birth hospital.', cite: 'T4 · policy p.8' }
          : { text: 'Born during the season and past the first week of life without a dose: give now.', cite: 'T4, T11 · policy p.8' };
      }
    }

    // P6: a dose given later is chosen by the weight on that day.
    if (r.status === 'schedule' && r.ruleSet === 'A') {
      r.doses = r.doses.map((d) => (d.product === 'nirsevimab' && d.dose !== '200 mg'
        ? Object.assign(nirsevimabFirstSeason(null), { note: 'Weigh on the day of the dose.' }) : d));
    }

    if (ACTIONABLE.includes(r.status) || r.status === 'schedule') {
      note('Give even if the child has already had RSV, including this season.', 'S2 · policy p.9');
      note('Can be given at the same visit as routine vaccines.', 'T7 · policy p.9');
    }

    return r;
  }

  // ------------------------------------------------------------ chart note

  const STATUS_WORD = {
    give: 'Recommended',
    schedule: 'Eligible later',
    consider: 'Clinical judgment',
    defer: 'Deferred',
    'not-recommended': 'Not recommended',
    contraindicated: 'Contraindicated',
    'out-of-scope': 'Outside policy scope',
  };

  function doseLine(d) {
    return `${productLabel(d.product)} ${d.dose} IM, ${d.volume}`;
  }

  // Plain-text summary for the chart or a prior-authorization note. Holds
  // age, never name or date of birth.
  function chartNote(r, input) {
    if (!r || r.status === 'incomplete') return '';
    const lines = [];
    lines.push('RSV monoclonal antibody assessment (AAP 2026 policy)');
    lines.push(`Visit ${input.visitDate}. Chronologic age ${r.ageLabel}.${r.ruleSet ? ` Rule set ${r.ruleSet} (${r.ruleSet === 'A' ? 'first season, under 8 months' : 'second season, 8 through 19 months'}).` : ''}`);
    lines.push(`Result: ${STATUS_WORD[r.status]} — ${r.headline}.`);
    if (r.doses.length) {
      lines.push(r.doses.length > 1 ? 'Product, one of:' : 'Product:');
      r.doses.forEach(d => lines.push(`- ${doseLine(d)}`));
    }
    lines.push('Basis:');
    r.reasons.forEach(x => lines.push(`- ${x.text} [${x.cite}]`));
    if (r.timing) lines.push(`Timing: ${r.timing.text} [${r.timing.cite}]`);
    return lines.join('\n');
  }

  return {
    RULES_VERSION,
    DEFAULT_SETTINGS,
    HIGH_RISK,
    RARE_CASES,
    PRODUCTS,
    MATERNAL_VACCINE,
    productLabel,
    parseDate,
    isoDate,
    longDate,
    addMonths,
    daysBetween,
    chronologicAge,
    seasonOf,
    validMD,
    evaluate,
    chartNote,
  };
});
