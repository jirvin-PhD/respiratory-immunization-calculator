# Respiratory Immunization Calculator

A static, mobile-friendly web page that tells a clinician whether, when and how to give RSV antibody (Beyfortus (nirsevimab) or Enflonsia (clesrovimab)) to an infant or young child, following the AAP 2026 recommendations. It shows the product and dose, the timing and why, with a citation for each rule. Beneath the result, a state block shows where the antibody can be given, who consents, who pays, and the state's RSV season.

**Released in stages.** This first release covers RSV antibody. COVID-19 and influenza vaccines will be added to the same calculator in later releases, each after review.

**Decision support only.** It does not replace clinical judgment, the FDA labels, or state and local guidance. Check every result against the current sources before acting.

## What's here

| Folder | What it is | Licence |
| --- | --- | --- |
| [`site/`](site/) | The calculator: the whole website, ready to deploy | [GPL-3.0](LICENSE), with the additional terms in [`LICENSING.md`](LICENSING.md) |
| [`Rules/`](Rules/) | [`Calculator Rules.md`](Rules/Calculator%20Rules.md): every rule the calculator applies, with its basis; plus reference material (the AAP policy restated, and the eligibility flowchart) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |

## Rules

[`Rules/Calculator Rules.md`](Rules/Calculator%20Rules.md) states every rule the calculator applies, and nothing else. AAP is the source of truth; the FDA labels, ACOG and CDC appear where AAP defers to them. Where AAP leaves a point open, the rule says who settled it: a clinic decision, or "not from AAP or a clinician" for a default the developer chose. The result card cites these rule IDs next to each reason.

`Rules/Reference/` holds the AAP 2026 RSV policy restated rule by rule, with page numbers, and the eligibility flowchart.

## The site

| Path | What it is |
| --- | --- |
| `site/index.html` | The page |
| `site/js/rsv-rules.js` | RSV antibody logic |
| `site/js/state-rules.js` | The state block and state RSV seasons; federal rules live here |
| `site/data/states.js` | RSV records for 50 states and DC, generated from the authors' state research |
| `site/js/app.js` | Form handling and rendering only; no clinical logic |
| `site/css/styles.css` | Mobile-first styles, light and dark |
| `site/_headers` | Security headers (no outside requests, no framing, no indexing) |

Plain HTML, CSS and JavaScript: no build step and no dependencies.

## Privacy

Everything runs in the browser. The page sends no requests after loading (the security policy blocks them), has no analytics, and saves only one thing: the chosen state, in the browser's local storage on that device. No cookies. The copied chart note gives the child's age and the visit date, never name or date of birth.

## Run locally

From the `site` folder:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000/`.

## Deploy

`site/` is the finished site. Drag the `site` folder onto Netlify's deploy page, or connect the repository; `netlify.toml` publishes `site/` only.

## Licence

Copyright (C) 2026 Joseph Irvin and Lindsay Irvin.

- The calculator (`site/`) is licensed under the [GNU General Public License v3.0](LICENSE), with additional terms requiring modified versions to be marked as modified.
- The rules documents (`Rules/`) are licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

See [`LICENSING.md`](LICENSING.md) for details. Not affiliated with or endorsed by the AAP, CDC, FDA or ACOG.
