# Easter eggs in the goose journey

This page describes the second tranche of intentional barriers in the goose
exercise: the **Easter eggs**. They are scattered through the existing journey
so that a tester who has learned the original 19 issues still has something to
find. Each one is a declared, reproducible defect or a conforming "good egg"
control, recorded in the same registries as every other target.

The eggs were added in two batches on the same day. The
[second batch](#second-batch-language-metadata-motion-and-unicode) adds
language, metadata, motion and Unicode eggs, and a bonus page linked from the
confirmation page.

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

The eggs are spread unevenly across five pages, and in the second batch a
bonus page, so a tester cannot predict where the next one is. They do not
change between visits. A barrier that appears only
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
  checks each egg's own box on that page instead of the whole page. The
  overflow was already known: `tests/journey.spec.js` documents it as
  inherited from the original Express app.
- **Page weight.** The eggs add about 3.1 KB of uncompressed CSS, an 880-byte
  font loaded only on the two pages that use it, and 6.8 KB of new images. The
  start page gains the most, about 5.3 KB.

## Second batch: language, metadata, motion and Unicode

### Problem

The maintainer asked for more eggs after the first batch:

- Unicode used to fool tools, for example a heading made of a blank-looking
  character so that a skipped heading level looks correct to a checker.
- Text in another language with the wrong language of parts, and a page with
  the wrong page language.
- Bad metadata, because more people use AI assistants that read it. Some pages
  should link to a Markdown file whose information is wrong, or just different
  from the page.
- An image with far too much alternative text, and an informative image marked
  as decorative whose description is right above it.
- A page with parallax: animals running in different directions as you scroll,
  with a visual warning before it happens.
- A reminder that not every barrier fails WCAG. People are affected by things
  the standards do not cover.

The maintainer also noted that the answer page might be out of date. The local
answer sheet was current, but the published site is built from `master`, and
the first batch had not been pushed or merged. The published answer page will
stay without Easter eggs until this branch is merged and deployed.

### Classification and approval

- **Category:** intentional defect, plus resource-or-control for the good eggs.
- **Approval:** requested by the repository maintainer in the same
  conversation as the first batch. The pull request records the approval.
- **Schemas:** unchanged. No new field, enum value, classification or
  interaction action is introduced.

### What stays unchanged

- Every first-batch egg, identifier and test.
- The original 19 issues, their wording and the stated total.
- **When did you see the goose?** stays free of issues.
- The six-page journey. The new page is a bonus page outside the form flow.

### Design decisions

**A bonus page carries the motion.** Parallax needs a page that is long enough
to scroll, and motion on a form page would mix with the original defects there.
The new **Canada goose facts** page (`/steps/goose-facts/`) is linked from the
confirmation page. Its motion is not mixed with the original uncontrollable
GIF, so each finding can be attributed.

**The motion is warned about, but cannot be stopped.** A GOV.UK warning text
component at the top of the page says that animals run across the page as you
scroll. Nothing moves until the user scrolls. As you scroll, a fox in sharp
focus runs one way in the foreground, and a family of geese, blurred as if out
of focus, hurries the other way behind it. The motion ignores the
reduced-motion preference and has no off switch. Animation from Interactions
(2.3.3) is Level AAA, so this is recorded as best practice, not as a failure
against the AA target. The warning helps people decide, but it does not remove
the need for a way to stop the motion. The instructions page also mentions that
one bonus page moves, so nobody meets it unprepared.

**Unicode that fools a checker.** The facts page goes from its `h1` straight to
`h3` headings, with an `h2` in between that contains only U+3164 HANGUL
FILLER. On screen there is a blank gap. axe-core's `empty-heading` and
`heading-order` rules pass, because the heading has a character that is not
whitespace. During planning, U+2800 BRAILLE PATTERN BLANK and U+200B ZERO
WIDTH SPACE behaved the same way, and only a no-break space was reported. A
second Unicode egg uses Cyrillic letters that look like Latin ones: the link
to the facts page reads "Canada", but three of its letters are Cyrillic "а"
(U+0430). Find-in-page, voice control commands and translation can fail to
match it. Its accessible name matches the visible label exactly, so Label in
Name (2.5.3) is satisfied.

**Language.** The facts page is English but declares `lang="fr-CA"`, as if a
French template had been reused. On the goose type page, the French name of
the bird, « bernache du Canada », is marked `lang="es"`. Both codes are valid,
so automated checks that only validate the code pass.

**Metadata that AI assistants read.** Pages link to Markdown versions with
`<link rel="alternate" type="text/markdown">`:

- the start page's Markdown version matches the page (a comparison control);
- the check your answers page's Markdown version says that answers can be
  changed for 30 days. The page says, in an image of text, that they cannot;
- the facts page's Markdown version is an older draft. It describes sections
  that no longer exist and does not mention the moving animals.

The facts page also has structured data (JSON-LD) that declares
`noMotionSimulationHazard` and claims WCAG 2.2 AAA conformance. The goose type
page adds a second viewport tag that disables zoom on mobile devices. The
Do you like geese? page, which already has an empty title, has a meta
description copied from the date page.

**Alternative text.** The V-formation diagram appears twice. On the Do you
like geese? page it has `alt=""`, and the paragraph immediately above it
describes everything the diagram shows. The W3C images tutorial treats an
image whose information is already in nearby text as one that should be
ignored, so this is recorded as a context-dependent good egg, not as a defect.
It would become a defect if the paragraph were removed or changed. On the facts
page the same diagram has an alternative of more than 600 characters that
repeats the caption and adds needless detail.

**Not every barrier fails WCAG.** The answer sheet now lists who each egg
affects, and states how many eggs are not claimed as WCAG failures.

### The second-batch eggs

| Page | Identifier | Kind | What a tester can find |
| :--- | :--- | :--- | :--- |
| Do you like geese? | `geese-meta-description-wrong-page` | Defect | The meta description describes the date page. |
| Do you like geese? | `geese-diagram-described-by-adjacent-text` | Good egg | The diagram has `alt=""` and the paragraph above describes it fully. |
| What type of goose did you see? | `goose-type-french-name-wrong-language` | Defect | « bernache du Canada » is marked `lang="es"`. |
| What type of goose did you see? | `goose-type-viewport-blocks-zoom` | Defect | A second viewport tag sets `maximum-scale=1` and `user-scalable=no`. |
| Check your answers | `check-markdown-alternate-contradicts-page` | Defect | The Markdown version says answers can be changed for 30 days. |
| Confirmation page | `end-link-text-homoglyphs` | Defect | The link to the facts page spells "Canada" with Cyrillic letters. |
| Canada goose facts | `facts-page-language-wrong` | Defect | The English page declares `lang="fr-CA"`. |
| Canada goose facts | `facts-blank-character-heading` | Defect | An `h2` made only of U+3164 HANGUL FILLER sits between the `h1` and the `h3` headings. |
| Canada goose facts | `facts-parallax-ignores-reduced-motion` | Defect | A fox and blurred geese run in opposite directions as you scroll, even with reduced motion requested, and there is no way to stop them. |
| Canada goose facts | `facts-metadata-false-accessibility-claims` | Defect | JSON-LD declares no motion hazard and claims WCAG 2.2 AAA. |
| Canada goose facts | `facts-markdown-alternate-out-of-date` | Defect | The Markdown version is an older draft with different sections. |
| Canada goose facts | `facts-image-alt-too-long` | Defect | The diagram's alternative is more than 600 characters long. |

The start page's accurate Markdown version is recorded as a comparison
control on `check-markdown-alternate-contradicts-page`. It is not a curated
good egg, because the control registry requires a WCAG expectation and no
success criterion covers alternate versions.

### Second-batch acceptance criteria

- Every egg above has one source record and one pattern identity, and both
  check-sync commands exit 0.
- Each egg has a preservation test, and each defect's recorded axe-core
  observation is checked against its own element.
- The parallax test emulates `prefers-reduced-motion: reduce`, confirms that
  nothing moves before the user scrolls, and confirms that the animals move
  after scrolling.
- The warning comes before the moving section in both reading order and
  visual order.
- The Markdown files are served with a Markdown content type, contain no
  links, and pass the documentation spelling and Markdown checks.
- The new page is in the static-build, layout and base-path checks. Its only
  exception is the declared page language.
- The answer sheet lists every egg on its page, shows who is affected, and
  counts the eggs that are not claimed as WCAG failures.
- The instructions page, worksheet and answer sheet stay free of automated
  WCAG 2.2 AA violations.

### Second-batch limitations

- No assistive-technology procedure has been run. How a screen reader
  pronounces a blank-looking heading, a Cyrillic word or English text in a
  French voice is an expectation, not an observation.
- The viewport egg only affects mobile browsers that honour the tag. Desktop
  browsers ignore it.
- No AI assistant was run against the Markdown or structured data. The records
  describe what a consumer would receive, not what any particular assistant
  says.
- Motion sensitivity varies. The motion is moderate and tied to scrolling, and
  the warning comes first, but some people may still be affected by it.

### Second-batch differences found during implementation

Recorded after implementation and compared with the plan above.

- **The facts page's Back link moved inside `main`.** In the layout's
  `beforeContent` block it sat outside every landmark, and axe-core reported
  `region`. That would have been a new defect in the surrounding page, so the
  link now opens the main content. The facts page has no page-level axe-core
  findings.
- **A served file nearly gave the answer away.** The first draft of the
  parallax script had a comment naming the missing reduced-motion check. Served
  JavaScript, CSS and markup must not name defects, so the comment now only
  describes what the script does.
- **The locator verifier needed to understand the document head.** A `meta`,
  `link` or `script` element is never rendered, so the verifier reported it as
  `hidden`, and it has no accessibility snapshot. The verifier now records
  `metadata: true` for an element inside `head`, skips the visibility check and
  screenshot for it, and `tests/defect-locators.spec.js` accepts the empty
  snapshot. The change applies to every record.
- **The build test forbade every Markdown file in the output.** It guards
  against publishing source documentation. It now allows exactly the three
  declared alternates and still fails on any other `.md` file.
- **axe-core can be scoped to head elements.** Running it on the restrictive
  viewport tag alone reports `meta-viewport`; on the meta description, the
  Markdown link or the structured data it runs no rules. The per-egg
  observation check therefore works for metadata too.
- **`meta-viewport` is the only new page-level finding.** The goose type page's
  entry in `tests/baseline/axe.json` now lists it, and the facts page has an
  empty entry.
- **The start page's Markdown check reads the first `h1`.** The start page has
  two, which is one of the original 19 issues.
- **Categories follow the existing ones.** The long alternative is
  `image-alternative`, the blank heading is `structure` and the Cyrillic link
  text is `typography`, like the Unicode script letters on the same page.
- **Page weight.** The second batch adds 770 bytes of uncompressed CSS to the
  shared stylesheet and between 150 and 550 bytes of markup to each existing
  page. The facts page is 7.2 KB of HTML, a 1.5 KB script and 2.7 KB of SVG
  images. The three Markdown files total 1.7 KB and are only downloaded by
  software that asks for them.

## Related documents

- [CONTRIBUTING-DEFECTS.md](CONTRIBUTING-DEFECTS.md)
- [ACCESSIBILITY-TESTING-BOUNDARIES.md](ACCESSIBILITY-TESTING-BOUNDARIES.md)
- [CONTROLS.md](CONTROLS.md)
- [KNOWN-DEFECTS.md](KNOWN-DEFECTS.md) and [KNOWN-CONTROLS.md](KNOWN-CONTROLS.md)
