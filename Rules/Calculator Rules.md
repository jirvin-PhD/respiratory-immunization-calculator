# Respiratory Immunization Calculator: Rules

Dec 8, 2026 · Joseph Irvin and Lindsay Irvin

This document states every rule the calculator applies, and nothing else. Each rule gives its basis, so a reader can tell AAP guidance from a choice the authors made.

**Contents**

- [How to read this](#how-to-read-this)
- [Part 1: RSV antibody](#part-1-rsv-antibody)
  - [General](#general)
  - [Season and timing](#season-and-timing)
  - [First season: under 8 months](#first-season-under-8-months)
  - [Second season: 8 through 19 months](#second-season-8-through-19-months)
  - [Products and doses](#products-and-doses)
  - [Special situations](#special-situations)
  - [State block](#state-block)
  - [Not in the calculator](#not-in-the-calculator)
- [Sources](#sources)

## How to read this

The calculator covers RSV antibody. COVID-19 and influenza vaccine will be added as Parts 2 and 3 when they are released.

**Rule IDs.** The result card cites these IDs next to each reason (for example "A3 · policy p.10"). IDs that come from the AAP policy keep the AAP policy's numbering (A1–A5, B1–B4, B2.1–B2.8, T1–T7, S1–S5); the [AAP policy reference](Reference/AAP%20RSV%20Policy%202026.md) restates that policy on its own. Rules the calculator adds continue each family's numbering (A6, B5, T8, S7 and on). IDs are unique within a part; across parts, write them with the part name (for example "RSV T8").

**Basis.** Every rule ends with one of these:

| Basis | Meaning |
| --- | --- |
| **AAP** | AAP 2026 RSV policy statement (page given), its technical report, the AAP FAQ, the AAP Visual Guide or the AAP schedule |
| **FDA label** | The product's FDA prescribing information |
| **ACOG** | ACOG guidance on the parent's Abrysvo (RSVpreF) vaccine, which the AAP policy defers to |
| **Federal** or **state** | A federal rule or program, or the authors' research on state law and programs |
| **Clinic decision** | A point AAP leaves open, settled by the clinician (Nov 29–30, 2026) |
| **Not from AAP or a clinician** | A default the developer chose where neither settles the point. A clinic decision can replace it. |

**Conventions.** Products are written Brand (generic): Beyfortus (nirsevimab), Enflonsia (clesrovimab), and the parent's vaccine Abrysvo (RSVpreF). "RSV antibody" means either Beyfortus (nirsevimab) or Enflonsia (clesrovimab). "Policy p.N" is a page of the AAP 2026 RSV policy statement.

---

## Part 1: RSV antibody

![Eligibility decision flow: age picks the rule set; one question decides the dose](Reference/eligibility-decision-flow.png)

Age picks the rule set. Under 8 months, the question is whether the birthing parent's Abrysvo (RSVpreF) protects the baby (A). From 8 through 19 months, the question is whether the child is high risk (B). Special situations (S) and timing (T) can change either answer.

### General

1. **G1 — Age.** Age is chronologic on the day of the visit, never corrected for prematurity. *AAP: policy p.5; AAP FAQ (age on the day of the dose).*
2. **G2 — Who is covered.** Birth through 19 months, up to the 20-month birthday. At 20 months or older the result is "Not applicable". *AAP: policy p.5 (B1); AAP FAQ ("through 19 months" includes 19-month-olds; not recommended at 20 months or older).*
3. **G3 — Order.** The calculator decides in this order, and a later step can override an earlier one:
   1. age (G2);
   2. first-season rules (A) under 8 months, or second-season rules (B) from 8 months;
   3. a dose after an antibody-depleting procedure (S1, S7);
   4. severe allergy to a product (S4);
   5. moderate or severe illness (S3);
   6. timing in or before the season (T).

   *Not from AAP or a clinician: the order follows the policy's logic.*
4. **G4 — Results.** Every result is one of: **Give**; **Schedule** (eligible from a later date); **Clinical judgment**; **Defer**; **Not recommended**; **Do not give**; **Not applicable**. Each lists its reasons with rule IDs. *Not from AAP or a clinician.*
5. **G5 — Entry checks.** The calculator asks for corrections instead of giving a result when: the date of birth is after the visit; the last dose is before birth or after the visit; a procedure date is after the visit; the weight is 0 or less, or over 40 kg. *Not from AAP or a clinician.*
6. **G6 — No identifying information.** The calculator asks for no name or record number. The chart note gives the visit date and age, never the name or date of birth. *Clinic decision (no identifying information); the chart note wording is not from AAP or a clinician.*

### Season and timing

1. **T1 — Season.** The RSV season runs October 1 through March 31 in most of the continental US. This is the default. *AAP: policy p.7.*
2. **T2 — Changing the season.** Health departments may extend or shorten the season, so the default dates are a setting in the page footer. A change lasts until the page is reloaded. A state's own published season (T9) takes priority over the setting. *AAP: policy p.7–8.*
3. **T3 — Individual exceptions.** For one child, a dose outside the season is a clinical judgment (for example, travel to an area with more RSV, or concern that the family will not return). The calculator says so whenever the visit is before doses open, and gives a **Clinical judgment** result when the child would turn 8 months (first season) or 20 months (second season) before doses open. *AAP: policy p.8; AAP FAQ.*
4. **T4 — Newborns.** A baby born during the season gets the dose in the first week of life, ideally before leaving the birth hospital. *AAP: policy p.8.*
5. **T5 — Born outside the season.** An eligible infant gets a dose shortly before the season starts or as early in it as possible, at any visit. *AAP: policy p.8.*
6. **T7 — Other vaccines.** RSV antibody can be given at the same visit as routine vaccines. Every result that recommends a dose says so. *AAP: policy p.9.*
7. **T8 — Doses open September 1.** "Shortly before the season" (T5) means from September 1 for the default season.
   - From September 1 to the season start, the result is **Give**.
   - Before September 1, a child who is otherwise eligible gets **Schedule**: "Eligible: give from September 1".
   - Either way, if the child would age out before the season ends, the result adds the last day to give it: the day before the 8-month birthday (first season) or the 20-month birthday (second season).

   *Clinic decision; T3, T5.*
8. **T9 — State seasons.** When a state has published its 2026–2027 RSV antibody season, the calculator uses it instead of the setting. Doses open on the 1st of the month before a state's season starts, unless the state sets its own date.

   | State | Season used | Doses open |
   | --- | --- | --- |
   | Alaska | Oct 1 – May 31 | Sep 1 |
   | Hawaii | Year-round (T10) | — |
   | North Carolina | Oct 1 – Mar 31 | Oct 1 (state rule) |
   | Florida | By county: Northwest Oct – Apr; North Sep – Mar; Central Aug – Mar; Southwest Sep – Apr; Southeast year-round. The calculator asks for the county. | 1st of the month before |
   | Oregon, Texas | The setting (T1, T2), with a note on the state's own practice | Sep 1 |
   | Every other state | The setting (T1, T2) | Sep 1 |

   *Clinic decisions (use the state's season; Florida by county); dates from the authors' state research as of Nov 30, 2026. The doses-open rule for state seasons is not from AAP or a clinician: it extends T8.*
9. **T10 — Year-round regions** (Hawaii, southeast Florida). There is no season boundary. Under 8 months, the first-season rules apply; from 8 through 19 months, the second-season rules. A child is treated as already covered after any dose in the last 6 months, or any dose given at 8 months or older. *Not from AAP or a clinician. AAP defines no season for year-round regions; the AAP FAQ says protection lasts at least 5 months.*
10. **T11 — Past the first week.** "In the first week of life" (T4) applies through day 7. After that, a baby born during the season who has not had a dose gets "give now". *AAP: T4; the wording after day 7 is not from AAP or a clinician.*

### First season: under 8 months

Give one dose to a baby under 8 months who has not had one this season, unless the birthing parent's Abrysvo (RSVpreF) protects the baby.

1. **A1 — Age and season.** The baby is under 8 months and born during or entering their first RSV season. *AAP: policy p.5.*
2. **A2 — Immunize** if any one of these is true:
   1. the birthing parent did not receive Abrysvo (RSVpreF) during this pregnancy (a dose in an earlier pregnancy does not count);
   2. it is unknown whether the parent received it;
   3. the baby was born less than 14 days after the parent's dose.

   *AAP: policy p.5; ACOG.*
3. **A3 — Protected by the parent's vaccine.** If the parent received Abrysvo (RSVpreF) during this pregnancy, 14 or more days before birth, within the ACOG window (A5) and within the seasonal window (A8), the result is **Not recommended** ("Not needed: protected by the parent's vaccine"), unless a rare case applies (S5) or the baby later had an antibody-depleting procedure (S7). *AAP: policy p.10.*
4. **A4 — One dose.** One dose covers the season. A baby who already had Beyfortus (nirsevimab) or Enflonsia (clesrovimab) this season gets **Not recommended**, except for a repeat dose after an antibody-depleting procedure (S1). *AAP: policy p.7.*
5. **A5 — ACOG window.** The parent's dose counts only if given at 32 weeks 0 days through 36 weeks 6 days of pregnancy. *AAP: policy p.5 and p.10 defer to ACOG; ACOG.*
6. **A6 — Recording the parent's dose.** The parent's dose can be entered by date or by gestational age; either one is enough.
   - A date is checked for 14 or more days before birth (A2), for the seasonal window (A8) and for entry errors (A9). If the baby counts as protected, a note asks to confirm the gestational age.
   - A gestational age is checked against the ACOG window (A5). If the baby counts as protected, a note asks to confirm the dose was 14 or more days before birth and within the seasonal window.
   - If both are entered, both are checked.

   *Clinic decision (Nov 30, 2026).*
7. **A7 — Outside the ACOG window.** A dose given 14 or more days before birth but outside 32 0/7 to 36 6/7 weeks does not count as protection. The result is **Clinical judgment**, showing both products. It notes that the AAP Visual Guide does not ask gestational age. *Clinic decision.*
8. **A8 — Outside the seasonal window.** A dose given outside the seasonal vaccination window does not count as protection; the result is **Clinical judgment**.
   - Default season: the window is September 1 through March 1.
   - States with their own season (T9): from the 1st of the month before the season starts to the 1st of its last month (Alaska: September 1 through May 1).
   - Year-round regions: no limit.

   *Clinic decision; AAP schedule p.13 ("September through March 1"). The window for state seasons is not from AAP or a clinician.*
9. **A9 — Impossible dates.** A parent's dose dated after the birth or more than 300 days before it, or a gestational age at the dose that would put birth past 44 weeks, is treated as an entry error. The calculator asks to check the dates. *Not from AAP or a clinician.*
10. **A10 — Protection that may wane.** A protected baby who will meet the season as maternal antibody wanes (for example, parent vaccinated in February, baby born in spring) gets no dose unless a rare case applies (S5). *Clinic decision: follow A3; no AAP source addresses it.*
11. **A11 — Born late in an earlier season.** A baby born late in one season who is still under 8 months when the next starts:
    - never immunized: one dose, at first-season dosing;
    - already immunized after birth: **Not recommended**. A note says a second dose for a high-risk baby is a clinical judgment the policy does not address.

    *AAP: AAP FAQ.*

### Second season: 8 through 19 months

Give one dose of Beyfortus (nirsevimab) 200 mg to a child 8 through 19 months who meets any high-risk criterion.

1. **B1 — Age and season.** The child is 8 through 19 months and entering their second RSV season. *AAP: policy p.5.*
2. **B2 — High risk.** The child meets at least one criterion in the table below. *AAP: policy p.5–6; technical report p.14–19.*
3. **B3 — Prior protection does not matter.** B2 applies whatever the parent's Abrysvo (RSVpreF) status, and whether or not the child had a first-season dose. *AAP: policy p.5.*
4. **B4 — Not high risk, no dose.** A child who meets no criterion gets **Not recommended**. *AAP: policy p.7.*
5. **B5 — One dose per season.** A child who already had a dose this season gets **Not recommended** (but see B8 and S1). *AAP: policy p.7.*
6. **B6 — Turned 8 months in the first season without a dose.**
   - Not high risk: **Not recommended**, "Not eligible". *AAP: AAP FAQ.*
   - High risk: **Give** Beyfortus (nirsevimab) 200 mg, with a note that the FDA label writes 200 mg for the second season. *Clinic decision: follow the AAP Visual Guide, which recommends high-risk children 8 through 19 months by age alone.*
7. **B7 — Third season by count.** A child born late in a season can be in their third season while still under 20 months. The age range governs: give, with a note. *Clinic decision; B1.*
8. **B8 — Half a dose given.** If only 100 mg of the 200 mg dose was given, give the other 100 mg as soon as possible. *AAP: AAP FAQ.*

| ID | High-risk criterion | What counts | Basis |
| --- | --- | --- | --- |
| B2.1 | Born before 32 weeks 0 days | Regardless of any need for medication or other support | Policy p.5 |
| B2.2 | Chronic lung disease needing support | From prematurity or another significant neonatal condition (eg, meconium aspiration, congenital diaphragmatic hernia), with chronic corticosteroids, diuretics or supplemental oxygen at any time in the 6 months before the second season starts. Lung disease without that support does not count. | Policy p.5–6 |
| B2.3 | Hemodynamically significant congenital heart disease | Counts: acyanotic disease on heart-failure medication and needing cardiac surgery; moderate to severe pulmonary hypertension. Does not count on its own: secundum ASD, small VSD, pulmonic stenosis, uncomplicated aortic stenosis, mild coarctation, PDA, lesions fully corrected by surgery (unless still on heart-failure medication), mild untreated cardiomyopathy. Cyanotic defects or treated cardiomyopathy: decide with pediatric cardiology. | Policy p.6; technical report p.14 |
| B2.4 | Anatomic pulmonary abnormality or neuromuscular disorder | Neuromuscular: any neurologic condition, hypoxic-ischemic encephalopathy sequelae, traumatic brain injury, metabolic disorders with neuromuscular involvement, degenerative CNS disease, muscular dystrophy, neural tube defect, motor neuron disease, epilepsy or recurrent seizures. Pulmonary: conditions that impair clearing secretions (ineffective cough, recurrent reflux, pulmonary malformation, tracheoesophageal fistula, upper airway conditions, tracheostomy). | Policy p.6; technical report p.14–15 |
| B2.5 | Severe immunocompromise | Hematopoietic cell or solid organ transplant, primary immunodeficiency, chemotherapy | Policy p.6; technical report p.16 |
| B2.6 | Down syndrome or another chromosomal difference | Includes other trisomies or chromosomal differences that impair airway clearance or immune function | Policy p.6; technical report p.18 |
| B2.7 | Cystic fibrosis with severe lung disease or poor growth | Hospitalized for a pulmonary exacerbation in the first year after birth, chest imaging abnormalities that persist when stable, or weight-for-length below the 10th percentile. Cystic fibrosis without these does not count. | Policy p.6; technical report p.19 |
| B2.8 | American Indian or Alaska Native | No further condition needed | Policy p.6 |

### Products and doses

Either product in the first season, with no AAP preference between them; only Beyfortus (nirsevimab) in the second.

| ID | Product and dose | When |
| --- | --- | --- |
| P1 | Beyfortus (nirsevimab) 50 mg (one 50 mg/0.5 mL syringe) | First season, weight less than 5 kg |
| P2 | Beyfortus (nirsevimab) 100 mg (one 100 mg/1 mL syringe) | First season, weight 5 kg or more |
| P3 | Enflonsia (clesrovimab) 105 mg (one 105 mg/0.7 mL syringe) | First season only, any weight |
| P4 | Beyfortus (nirsevimab) 200 mg (two 100 mg/1 mL syringes at the same visit) | Second season (8 through 19 months), any weight |

*AAP: policy p.7 (both products in the first season, no preference; only Beyfortus (nirsevimab) in the second); FDA labels (doses; "5 kg and greater"; Enflonsia (clesrovimab) for the first season only). The Beyfortus (nirsevimab) label allows 200 mg up to 24 months; AAP limits it to 8 through 19 months.*

1. **P5 — No weight entered.** Both Beyfortus (nirsevimab) strengths are shown, with a note to enter the weight. *Not from AAP or a clinician.*
2. **P6 — Weigh on the day.** When a first-season dose is scheduled for a later date, the result shows both strengths and says to weigh the baby on the day of the dose. *FDA label: body weight at the time of dosing.*
3. **P7 — Never Enflonsia (clesrovimab) at 8 months or older.** *AAP: policy p.7; FDA label.*

### Special situations

1. **S1 — Repeat dose after an antibody-depleting procedure.** A child who already had a dose and then has cardiopulmonary bypass, ECMO, plasmapheresis or exchange transfusion gets a repeat dose once stable.

   | Last dose | Procedure within 90 days of it | More than 90 days |
   | --- | --- | --- |
   | Beyfortus (nirsevimab), first season | Weight-based dose (P1, P2) | 50 mg |
   | Beyfortus (nirsevimab), second season | 200 mg | 100 mg |
   | Enflonsia (clesrovimab) | Another 105 mg | Another 105 mg |

   *AAP: policy p.10; FDA labels (dosing). The labels name cardiopulmonary bypass only; ECMO and plasmapheresis come from the AAP policy.*
2. **S2 — Earlier RSV infection.** Give as recommended even if the child already had RSV, including this season. Every result that recommends a dose says so. *AAP: policy p.9.*
3. **S3 — Acute illness.** A child who is moderately or severely ill, with or without fever (including current RSV), gets **Defer**: give once symptoms improve. Mild illness is not a reason to wait. *AAP: policy p.9.*
4. **S4 — Severe allergy.** A product is never given to a child with a history of severe allergic reaction (eg, anaphylaxis) to it or its components. If the other product is still suitable, it alone is shown; if none is, the result is **Do not give**. *AAP: policy p.11.*
5. **S5 — Rare cases.** For a baby protected by the parent's vaccine (A3), the result becomes **Clinical judgment** if any of these is checked:
   - the parent may not have mounted an adequate response (eg, an immunocompromising condition);
   - the parent has a condition that reduces antibody transfer across the placenta (eg, HIV infection);
   - the baby is at substantially increased risk (eg, hemodynamically significant heart disease, ICU stay needing oxygen at discharge).

   *AAP: policy p.10–11.*
6. **S7 — Procedure after the parent's vaccine.** A baby under 8 months whose parent's vaccine counted as protection (A3), or was outside a window (A7, A8), and who then had cardiopulmonary bypass, ECMO, plasmapheresis or exchange transfusion, gets **Give** at first-season dosing. A note says the AAP Visual Guide calls this "may be considered". *Clinic decision; AAP policy p.10 (repeat-dose section: "recommended") and p.10–11 (rare cases: "may be considered").*
7. **S8 — Procedure after a dose in an earlier season.** S1 applies whenever the procedure followed the last dose, even if that dose was in an earlier season (for example, Beyfortus (nirsevimab) 50 mg after more than 90 days). A second-season high-risk child gets the full 200 mg dose (B2) anyway. *AAP policy p.10 sets no season limit; applying S1 across seasons is not from AAP or a clinician.*
8. **S9 — Exchange transfusion.** Treated like bypass, ECMO and plasmapheresis for S1 and S7. *AAP policy p.10–11 lists exchange transfusion among procedures that remove maternal antibody (S5). Treating it as a repeat-dose procedure (S1) is not from AAP or a clinician.*

### State block

When a state is chosen and RSV antibody applies, one block under the result shows where it can be given, who consents, who pays, and the state's RSV season. The dose never depends on the state; the season can (T9).

1. **ST1 — The state record.** Each of the 50 states and DC has one record, researched as of Nov 30, 2026. The block shows:
   - the state's position (matches AAP, follows CDC/ACIP, its own guidance, or none stated);
   - a confidence level (high, medium or low);
   - details and caveats;
   - the state's sources, with links.

   *State: the authors' research. Clinic decision: show one block and research low-confidence states again before release (done).*
2. **ST2 — Where it can be given.** "Give it in the office, clinic or birth hospital" in every state. Pharmacies are not mentioned: no state clearly lets pharmacists give RSV antibody to infants on their own authority. *Clinic decision. Federal: the PREP Act covers COVID-19 and influenza vaccines only, not RSV antibody.*
3. **ST3 — Consent.** A parent or guardian consents. Where the state's general age for a minor to consent to vaccination is not 18, the age is shown. A state rule specific to RSV antibody consent is shown as a caution. *State.*
4. **ST4 — Medicaid or uninsured.** Free through Vaccines for Children (VFC): Beyfortus (nirsevimab) in either season; Enflonsia (clesrovimab) in the first season only. *Federal: VFC resolution 09/23-1; CDC footnote of Apr 20, 2026 (Enflonsia (clesrovimab) first season only); Medicaid EPSDT.*
5. **ST5 — Insurance not known.** A line says the antibody is free through VFC if the infant has Medicaid or no insurance, or is American Indian or Alaska Native; the private-insurance lines follow. *Not from AAP or a clinician.*
6. **ST6 — American Indian or Alaska Native, privately insured.** The child is eligible for VFC whatever their insurance. *Federal: CDC VFC Operations Guide (Jul 2026, p.25).*
7. **ST7 — State supply.** Where the state supplies RSV antibody free for insured infants, the block names what it supplies and notes that the plan still pays the administration fee: Beyfortus (nirsevimab) in Alaska and Connecticut; Enflonsia (clesrovimab) in Massachusetts; both products in Maine, New Hampshire, Rhode Island, Vermont and Washington. *State.*
8. **ST8 — State insurance law.** The state's own coverage rule for private plans is shown, marked as full, partial or unclear. Where there is none, the block says federal rules apply. *State.*
9. **ST9 — Federal coverage.** "Most private plans (not grandfathered plans), including self-funded employer plans, must cover Beyfortus (nirsevimab) with no cost-sharing (CDC-recommended since 2023)." *Federal: ACA, 45 CFR 147.130 (does not reach grandfathered plans).*
10. **ST10 — Groups AAP added in 2026.** For a second-season child who qualifies only through criteria AAP added in 2026 (B2.1, B2.3, B2.4, B2.6), or through B6, the ST9 line is replaced by "AAP-recommended but not on CDC's list: no-cost coverage of Beyfortus (nirsevimab) isn't guaranteed. Check the plan or state rule." CDC's own second-season groups (B2.2, B2.5, B2.7, B2.8) keep ST9.
    - For these children with Medicaid, no insurance or unknown insurance, the VFC line adds that VFC's second-season eligibility also follows CDC's list.

    *Clinic decision; the ACA rule follows CDC/ACIP, not AAP. The VFC caveat is not from AAP or a clinician.*
11. **ST11 — Enflonsia (clesrovimab) coverage.** The block warns that private no-cost coverage of Enflonsia (clesrovimab) is uncertain, because its 2025 federal recommendation is stayed in court. It appears only when Enflonsia (clesrovimab) is offered (first season), and not in states that supply it or name it in their own coverage rule. *Clinic decision (show both products and flag Enflonsia's coverage); federal: AAP v. Kennedy stay (Mar 16, 2026). Hiding it when Enflonsia (clesrovimab) is not offered is not from AAP or a clinician.*
12. **ST12 — RSV season.** When the state sets the season (T9), the block says which dates the calculator is using. *Clinic decision.*

### Not in the calculator

These AAP points are not part of the calculator's result: timing for a long birth hospitalization (AAP policy p.8–9), adverse event reporting (policy p.11), needle length, and billing.

---

## Sources

- AAP Committee on Infectious Diseases. [Recommendations for the Prevention of RSV Disease in Infants and Children: Policy Statement](https://doi.org/10.1542/peds.2026-079047). Pediatrics. 2026 (prepublication).
- AAP Committee on Infectious Diseases. [Technical report](https://www.immunize.org/wp-content/uploads/official-guidance/AAP_RSV_Technical_Report_2026079049.pdf), doi:10.1542/peds.2026-079049. Pediatrics. 2026 (prepublication).
- AAP. [RSV Immunization Administration Frequently Asked Questions](https://www.aap.org/en/patient-care/respiratory-syncytial-virus-rsv-prevention/rsv-frequently-asked-questions/), updated Oct 6, 2026.
- AAP. [RSV Immunization Administration: Visual Guide](https://www.aap.org/RSVguide), Sep 3, 2026.
- AAP. [Immunization schedule](https://downloads.aap.org/AAP/PDF/AAP-Immunization-Schedule.pdf), 2026, p.13.
- FDA label: [Beyfortus (nirsevimab-alip)](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=2f08fa60-f674-432d-801b-1f9514bd9b39), revised 6/2026, via DailyMed.
- FDA label: [Enflonsia (clesrovimab-cfor)](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=c9004a92-40e8-4cdb-b22d-d07929f8fc3b), revised 6/2025, via DailyMed.
- ACOG. [Maternal RSV Vaccination: Physician FAQ](https://www.acog.org/clinical/resources/physician-faqs/maternal-rsv-vaccination), updated August 2026.
- Federal coverage: 45 CFR 147.130; VFC resolution 09/23-1 and CDC's Apr 20, 2026 footnote; CDC VFC Operations Guide (Jul 2026); PREP Act declaration, 12th amendment.
- State records: the authors' research on all 50 states and DC, as of Nov 30, 2026. Each state's sources are listed in the calculator's state block.

---

© 2026 Joseph Irvin and Lindsay Irvin. Licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). See `LICENSING.md` at the project root.
