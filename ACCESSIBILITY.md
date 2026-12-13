# Accessibility

> **This is a demonstration and research environment. The exercise and its
> experiments are not accessible, and they will not be made accessible.**

Record a Goose Sighting is a training exercise and a research benchmark. Its
exercise pages, framework services and controlled experiments contain
accessibility barriers on purpose, so that people and testing tools have real
barriers to find. Removing them would remove the reason the site exists.

The shared infrastructure is different. Navigation, documentation, search, the
wildlife data service, the journey catalogue, results and reference pages
target WCAG 2.2 Level AA, with Level AAA improvements where practical. They have
not been independently assessed, and no conformance is claimed for them or for
the site as a whole.

The presence of intentional barriers is **not** a blanket exemption. An
accidental barrier in the shell, a catalogue, a filter, a comparison control or
an infrastructure page is a regression.

- Do not copy the exercise's code, designs or content into a real service.
- The barriers are described in words in the
  [answer key](https://mgifford.github.io/record-a-goose-sighting/defects/).
  Reading it before you try the exercise gives the answers away.
- Automated testing does not establish WCAG conformance.

## What is broken on purpose

| Area | Address | What it is for |
| :--- | :--- | :--- |
| Goose journey | `/` and `/steps/` | The training exercise: the original issues and the Easter eggs on six bonus pages |
| Laboratory | `/lab/` | Controlled test cases, each with one target and one rule question |
| Kestrel | `/kestrel/` | Composite widgets and multi-step journeys |
| Hedgehog, wombat and paca | `/hedgehog/`, `/wombat/`, `/paca/` | The same journey in React, Vue and Web Components, with one or two declared targets each |
| Visualisation experiments | `/explore/experiments/` | Controlled chart variants with one declared difference each |

The pages around the exercise and experiments are not meant to hold barriers of
their own, and automated tests scan them. A barrier that is not declared in the
registry is not part of the benchmark. It is either a mistake in the surrounding
pages or a gap in the registry. Report it as a
[GitHub issue](https://github.com/mgifford/record-a-goose-sighting/issues).

## How the boundary is declared

| Category | Authority | What to test |
| :--- | :--- | :--- |
| Intentional defective targets | `data/known-defects.json` and source records | That the declared condition remains reproducible and the comparison control still behaves correctly |
| Conforming controls | `data/known-controls.json` and `data/controls/` | That the control still meets its documented expectations; a control is never counted as a defect |
| Infrastructure | `data/site/page-classifications.json` | WCAG 2.2 AA smoke checks, keyboard operation, reflow, forced colours, reduced motion, search and route availability |
| Isolated fixtures | `data/site/page-classifications.json` | Fixture integrity and declared applicability; shared navigation may be intentionally absent |

Page classification is published at `/manifests/page-classifications.json` and
explained in `docs/INFORMATION-ARCHITECTURE.md`.

## Conformance target

- WCAG 2.2 Level AA for infrastructure and surrounding application.
- WCAG 2.2 Level AAA where practical, without claiming conformance.
- JSON, HTML and Markdown research artefacts remain usable without JavaScript
  where practical.
- No tracking, advertising, external analytics or unnecessary third-party
  requests.
- Static GitHub Pages hosting under `/record-a-goose-sighting/`.

## Every intentional barrier is declared

Each intentional barrier has a record in one registry, with a stable identifier,
the page, locators, expected and actual behaviour, the people it affects, its
WCAG mapping and its review status.

- [`data/known-defects.json`](data/known-defects.json) is the published registry
  (schema `known-defects/1`). It is also published as
  [CSV](data/known-defects.csv) and as
  [KNOWN-DEFECTS.md](docs/KNOWN-DEFECTS.md).
- Most WCAG mappings are candidates. None has had an independent review, and
  each record says so.
- Patterns expected to conform, and patterns tools may flag wrongly, are kept
  apart in [`data/known-controls.json`](data/known-controls.json). They are
  never counted as barriers.
- Journeys and scenarios reference the registry; they do not copy defect
  descriptions.

[DEFECT-DATA.md](docs/DEFECT-DATA.md) explains every field.

## Fingerprints

Every declared barrier carries two fingerprints, computed with the
[ACCESSIBILITY.md fingerprint profiles](https://mgifford.github.io/ACCESSIBILITY.md/examples/fingerprints/README.html):

| Profile | What it identifies | Display alias |
| :--- | :--- | :--- |
| `a11y/pattern/v1` | The kind of barrier: the rule, the normalized locator, the target and the state | `A11Y-PAT-…` |
| `a11y/occurrence/v1` | That pattern on one page. It contains the full pattern fingerprint. | `A11Y-OCC-…` |

To match a tool or audit finding to a declared barrier, compute its fingerprint
with the same profile and compare the full 64-character digest in
`fingerprint.value` or `fingerprint.pattern.value`. The display alias is
shortened, so two aliases that look the same are not proof of a match. The inputs
used for each fingerprint are recorded in `fingerprint.pattern.input` and
`fingerprint.location`.

The fingerprints are computed from the registry, not written by hand. See
[ADR-0001](docs/ADR-0001-unified-defect-registry.md) and
[DEFECT-DATA.md](docs/DEFECT-DATA.md#fingerprints).

## Pages that may cause harm

Some pages move, make sound or keep keyboard focus. Each one has a warning before
the hazard, and the instructions page lists them all. Nothing on the site
flashes. The barriers themselves are still there.

## How the barriers are tested

- Automated tests check that declared barriers are still present, so a fix
  shows up as a test failure.
- axe-core scans the infrastructure with the WCAG 2.2 A and AA tags, and the
  exercise pages with the AAA tags as well. A clean scan is not proof of
  accessibility.
- Manual and assistive-technology procedures are written down. None of them has
  been run yet, so no screen-reader output is recorded.
- Simulated forced colours is not equivalent to every Windows high-contrast
  configuration. A browser accessibility tree is not a screen-reader
  announcement. A screenshot is not a keyboard test.

## Automated guardrails

| Check | Command |
| :--- | :--- |
| Defect registry validity and generated-file sync | `npm run defects:validate` and `npm run defects:check-sync` |
| Control registry validity and sync | `npm run controls:validate` and `npm run controls:check-sync` |
| Locator resolution in a browser | `npm run defects:verify` |
| Documentation spelling, Markdown and links | `npm run quality:check` |
| Browser and accessibility regression suite | `npm test` |
| Cross-browser suite | `npm run test:all` |

The build validates journey, scenario, defect, control and route references and
fails on a broken reference.

## Known gaps and open work

- No independent Open Scans run has been imported. The results pages state this
  rather than presenting fictional history.
- The wildlife map is deliberately non-interactive. Interactive map and zoom
  experiments are not implemented yet.
- Chart.js, D3, Leaflet and Canvas are not used. The dependency decision is
  documented in `docs/VISUALISATION.md`.
- AI-assisted evaluation tasks are published, but no model evaluation results
  are included.
- The `paca` closed shadow root remains exploratory: an engine that cannot enter
  it has not evaluated the target.

## Definition of done for an accessibility change

- [ ] The change is classified as documentation-only, ordinary application,
      intentional defect, or schema/interoperability.
- [ ] Infrastructure has no new WCAG 2.2 A or AA automated findings.
- [ ] Keyboard operation and visible focus are checked for interactive
      infrastructure.
- [ ] Reflow at 320 CSS pixels, forced colours, dark appearance and reduced
      motion are checked where relevant.
- [ ] Intentional defects remain reproducible and comparison controls keep
      their expected behaviour.
- [ ] Journey and scenario references still resolve.
- [ ] Generated defect and control artefacts are in sync.
- [ ] Documentation states what was tested and what remains unverified.
- [ ] No assistive-technology result is claimed without recorded evidence.

## AI disclosure

Generative AI is used to assist with code, documentation, testing and
maintenance. AI-generated content may contain errors. Maintainers remain
responsible for accepting changes. AI-generated conclusions are not substitutes
for independent verification or human review. See the repository `README.md` for
the project-level disclosure.

## Related documents

- [README.md](README.md)
- [INFORMATION-ARCHITECTURE.md](docs/INFORMATION-ARCHITECTURE.md)
- [ACCESSIBILITY-TESTING-BOUNDARIES.md](docs/ACCESSIBILITY-TESTING-BOUNDARIES.md)
- [EASTER-EGGS.md](docs/EASTER-EGGS.md)
- [FRAMEWORK-PARITY.md](docs/FRAMEWORK-PARITY.md)
