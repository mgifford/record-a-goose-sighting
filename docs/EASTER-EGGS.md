# Easter eggs in the goose journey

This page describes the second tranche of intentional barriers in the goose
exercise: the **Easter eggs**. They are scattered through the existing journey
so that a tester who has learned the original 19 issues still has something to
find. Each one is a declared, reproducible defect or a conforming "good egg"
control, recorded in the same registries as every other target.

> **This page is part of the answer key.** Do not give it to someone who is about
> to do the exercise or to an evaluator during a blind comparison.

## Problem

The original exercise teaches 19 issues, most of them structural. It does not
ask a tester to look closely at what looks clickable, images that replace words,
images of text, abbreviations or font tricks. These are common in real services
and are mostly invisible to automated checks. The maintainer asked for these
patterns to be added as fun, hidden extras, with every one recorded in the
answer sheet.

## Change classification

- **Category:** intentional defect, plus resource-or-control for the three
  conforming controls (see
  [DEVELOPMENT-PRACTICE.md](DEVELOPMENT-PRACTICE.md#change-categories)).
- **Approval:** requested by the repository maintainer. The pull request
  records the approval.
- **Schemas:** unchanged. New records use `known-defects/1` and
  `known-controls/1` as they stand. No identifier, alias or fingerprint of an
  existing record changes.

## What stays unchanged

- The 19 original issues, their wording, their answer-key numbers and the
  sentence "There are 19 issues in total." The Easter eggs are listed in their
  own section of the answer sheet.
- `docs/original-goose-issues.json`. It is the imported inventory of the
  original exercise. The Easter eggs are curated records in `data/defects/`.
- **When did you see the goose?** It stays free of issues. That page teaches
  that some pages are clean and a tester should move on.
- Every existing focus-order assertion. New focusable elements are placed after
  the stops that the regression suite records.
- The celebration GIF. It remains a white domestic goose. Every new goose, and
  the start-page illustration, is a Canada goose.

## "Random" means scattered, not changing

The eggs are spread unevenly across five pages, so a tester cannot predict where
the next one is. They do not change between visits. A barrier that appears only
some of the time cannot be located, verified or compared between evaluators,
and [CONTRIBUTING-DEFECTS.md](CONTRIBUTING-DEFECTS.md#writing-the-fixture-page)
requires deterministic state. The "sometimes an SVG, sometimes a PNG" variety
is achieved by using different formats on different pages.

## The eggs

Identifiers are permanent. The page markup uses ordinary class names and does
not name the barrier.

### Start page

| Identifier | Kind | What a tester can find |
| :--- | :--- | :--- |
| `start-flag-image-named` | Good egg | An SVG Canada flag replaces the word "Canada" and has `alt="Canada"`. |
| `start-decorative-footprints-empty-alt` | Good egg | Decorative goose footprints with `alt=""`. |
| `start-image-of-text-matching-alt` | Defect | A PNG that looks like body text. Its alternative repeats the words exactly, but it is still an image of text. |
| `start-abbreviation-not-expanded` | Defect | "CDN" is used for Canadian with no expansion. Many readers know CDN as a content delivery network. |
| `start-link-styled-as-text` | Defect | A link with the same colour as the surrounding text and no underline. |

### Do you like geese?

| Identifier | Kind | What a tester can find |
| :--- | :--- | :--- |
| `geese-underlined-text-not-a-link` | Defect | Blue, underlined "Why do we ask this?" text that does nothing. |
| `geese-inline-flag-svg-hidden` | Defect | An inline SVG flag replaces the word "Canada" but is hidden with `aria-hidden="true"`. |
| `geese-link-without-pointer-cursor` | Defect | A link that shows the default arrow pointer on hover instead of the hand used by every other link. |
| `geese-decorative-image-announced` | Defect | The decorative footprints have a non-empty alternative, so a screen reader announces them. |

### What type of goose did you see?

| Identifier | Kind | What a tester can find |
| :--- | :--- | :--- |
| `goose-type-inline-flag-svg-named` | Good egg | An inline SVG flag replaces the word "Canada" with `role="img"` and an accessible name. |
| `goose-type-flag-png-descriptive-alt` | Defect | A PNG flag replaces the word "Canada", but its alternative describes the flag instead of saying "Canada". |
| `goose-type-link-colour-only` | Defect | A link distinguished from the surrounding text only by colour, with no underline on hover. |
| `goose-type-icon-ligature-read-aloud` | Defect | A self-hosted icon font turns the text `maple_leaf` into a leaf icon. The link's accessible name starts with "maple_leaf". |

### Check your answers

| Identifier | Kind | What a tester can find |
| :--- | :--- | :--- |
| `check-flag-png-empty-alt` | Defect | A PNG flag replaces the word "Canada" but has `alt=""`, so the word disappears for screen reader users. |
| `check-decorative-image-missing-alt` | Defect | The decorative footprints have no `alt` attribute at all. |
| `check-abbreviation-wrong-expansion` | Defect | `<abbr title="Content Delivery Network">CDN</abbr>` in a sentence about Canadian geese. |
| `check-image-of-text-generic-alt` | Defect | An SVG that looks like body text, with the generic alternative "Important information". |

### Confirmation page

| Identifier | Kind | What a tester can find |
| :--- | :--- | :--- |
| `end-flag-svg-alt-missing` | Defect | An SVG flag in an `img` with no `alt`. The SVG file has its own `<title>Canada</title>`, which an `img` element does not expose. |
| `end-unicode-styled-text` | Defect | A club name written in Unicode mathematical script letters from a "fancy font" generator. |
| `end-pointer-cursor-on-static-image` | Defect | A sticker that shows a hand pointer and a hover effect but does nothing when activated. |
| `end-icon-font-link-unnamed` | Defect | A link whose only content is an icon-font glyph inserted with CSS. No word names its destination. |
| `end-text-same-colour-as-background` | Defect | The last paragraph on the page has the same text and background colour. |

## Fonts used creatively

The icon font is a tiny self-hosted WOFF2 file generated by
`scripts/art/make-goose-glyphs.py`. It reproduces the two common icon-font
patterns without loading a third-party library:

- **Ligature icons**, as in Material Symbols: a word typed in the markup is
  drawn as an icon. The word stays in the accessible name. If the font fails to
  load or ligatures are disabled, the raw word is shown instead.
- **Private Use Area glyphs inserted with CSS**, as in Font Awesome: an empty
  element shows an icon through `::before` content. Nothing in the markup names
  the link. Chromium exposes the Private Use Area character itself as the
  link's name, so a check that only looks for a non-empty name passes it.
  axe-core discards the character and reports `link-name`.

The Unicode "fancy text" egg needs no font file. It uses mathematical
alphanumeric characters that look like a script typeface. Depending on the
screen reader, they may be read as mathematical symbols, spelled out or
skipped. That is an expectation, not an observation; see Limitations.

No external font service is used. This avoids a third-party request, keeps the
page weight low and keeps the exercise usable offline.

## Answer sheet

The answer sheet (`/steps/answers/`) keeps the original 19 issues unchanged and
adds an **Easter eggs** section generated from the registry at build time. Each
entry shows the page, the title, what goes wrong, who is affected, the WCAG
mapping and its status, the recorded axe-core observation, and the permanent
identifier and fingerprint. A second list shows the good eggs from the control
registry. Because both lists are generated, a new egg cannot be added to the
registry without appearing on the answer sheet.

## Acceptance criteria

- Every egg above has exactly one source record (`data/defects/<id>.json` or
  `data/controls/<id>.json`), and every defect has one pattern identity in
  `data/defect-patterns.json`.
- `npm run defects:check-sync` and `npm run controls:check-sync` exit 0.
- A Playwright test preserves each defect and each good egg by asserting the
  property that makes it a barrier or makes it conform.
- Each defect records a dated axe-core 4.14.1 observation, and a
  version-sensitive test asserts it per target, not per page.
- The answer sheet lists every egg in the registry, and the original 19 entries
  are unchanged.
- The surrounding pages (instructions, worksheet, answers) have no WCAG 2.2 AA
  automated violations.
- No new horizontal overflow at 320 CSS pixels.
- The date page remains free of issues.

## Limitations

- No assistive-technology procedure has been run. Every procedure is recorded as
  `not-run`. Statements about what a screen reader says are expectations from
  the markup, not observations.
- WCAG mappings are candidates or best practice. None is independently
  reviewed.
- Rendering of the image of text, the icon font and the Unicode script letters
  depends on the platform's fonts. The images of text are drawn to match the
  default body font stack and may look slightly different on some systems.
- axe-core observations are for the default page state in Chromium. They are
  not a statement about other engines or browsers.

## Differences found during implementation

Recorded after implementation and compared with the plan above.

- **The icon-font link is not literally unnamed.** The plan said nothing named
  the link. Chromium's accessibility tree and Playwright's name calculation
  both return the Private Use Area character U+E000, while axe-core discards it.
  The record's title, behaviour and detection note now say "no meaningful
  accessible name", and the test accepts a name made only of Private Use Area
  characters.
- **The locator verifier needed to understand `alt=""`.** `defects:verify` and
  `tests/defect-locators.spec.js` accepted an empty accessibility snapshot only
  for `aria-hidden` targets. `check-flag-png-empty-alt` is the first defect
  target removed from the tree by `alt=""`, so the verifier now also records
  `presentational: true` for an image with an empty alternative or an explicit
  `none` or `presentation` role. The change applies to every record.
- **axe-core passes the two link-styling eggs.** `link-in-text-block` passes
  the start-page link, which has the same colour as its sentence, and the
  colour-only link on the goose type page, which has about 3.8:1 contrast with
  the text. Both records say so; the tests assert the pass.
- **The same-colour paragraph is "needs review", not a violation.** axe-core
  lists `color-contrast` as incomplete for `#goose-whisper`. The record uses the
  `inconclusive` result.
- **The good eggs are listed in page order** on the answer sheet, not
  alphabetically.
- **The confirmation page already overflows at 320 CSS pixels** because of the
  original celebration GIF. That is outside this tranche, so the overflow test
  checks each egg's own box on that page instead of the whole page. The GIF is
  reported as an unverified finding, not recorded as a defect.
- **Page weight.** The eggs add about 3.1 KB of uncompressed CSS, an 880-byte
  font loaded only on the two pages that use it, and 6.8 KB of new images. The
  start page gains the most, about 5.3 KB.

## Related documents

- [CONTRIBUTING-DEFECTS.md](CONTRIBUTING-DEFECTS.md)
- [ACCESSIBILITY-TESTING-BOUNDARIES.md](ACCESSIBILITY-TESTING-BOUNDARIES.md)
- [CONTROLS.md](CONTROLS.md)
- [KNOWN-DEFECTS.md](KNOWN-DEFECTS.md) and [KNOWN-CONTROLS.md](KNOWN-CONTROLS.md)
