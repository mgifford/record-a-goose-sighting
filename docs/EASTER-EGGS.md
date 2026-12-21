# Easter eggs in the goose journey

This page describes the second tranche of intentional barriers in the goose
exercise: the **Easter eggs**. They are scattered through the existing journey
so that a tester who has learned the original 19 issues still has something to
find. Each one is a declared, reproducible defect or a conforming "good egg"
control, recorded in the same registries as every other target.

The eggs were added in four batches on the same day. The
[second batch](#second-batch-language-metadata-motion-and-unicode) adds
language, metadata, motion and Unicode eggs, and a bonus page linked from the
confirmation page. The
[third batch](#third-batch-form-errors-that-appear-when-you-interact) adds a
bonus form whose errors only appear when someone interacts with it. The
[fourth batch](#fourth-batch-every-wcag-22-success-criterion) adds three
more bonus pages, so that every WCAG 2.2 success criterion is represented.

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

## Third batch: form errors that appear when you interact

### Problem

The maintainer asked for more form errors, especially ones that only appear
when someone interacts with the form. Most of the existing eggs can be found by
reading the page or running a scan in its first state. Many real form barriers
only appear after a person types, pastes, moves through radio buttons, submits
with a mistake or takes a while to finish.

### Classification and approval

- **Category:** intentional defect, plus resource-or-control for the good eggs.
- **Approval:** requested by the repository maintainer in the same
  conversation as the first two batches.
- **Schemas:** unchanged. The existing interaction actions (`click`, `focus`,
  `press`, `type`, `waitFor`, `assert`) describe every reproduction except
  pasting and waiting for a time limit, which are recorded as preconditions and
  reproduced by the tests.

### What stays unchanged

- The six-page journey keeps its original behaviour. It has no validation, and
  `tests/journey.spec.js` checks that empty answers can still be submitted.
  Adding validation there would change the original exercise.
- **When did you see the goose?** stays free of issues.
- Every earlier egg, identifier and test, and the original 19 issues.

### Design decisions

**A second bonus page holds the form.** The confirmation page already says
"You are now a member of the Canada Goose Fan Club". A new link under it opens
**Set up your fan club membership** (`/steps/fan-club/`), a short GOV.UK-style
form. Putting the eggs there keeps the journey intact and lets each finding be
attributed to one form.

**Most eggs need an interaction.** Only one egg is visible in the page's first
state. The others need a tester to paste, use the arrow keys, type, submit with
mistakes, move to a field with an error, or wait.

**Some parts are built correctly on purpose.** The error summary appears when
the form is submitted with mistakes. It takes focus, starts the page title with
"Error:", and its links move focus to the fields. The name field's error
message is shown in text, starts with a visually hidden "Error:", and is
connected to the field. These are good eggs: they show what the other errors
should have done, and a tool or tester that reports them is wrong.

**The time limit happens once.** Two minutes after the page loads, the form is
cleared and a message says the session timed out. There is no warning
beforehand and no way to ask for more time. It happens once per visit, so
testers can still try the other eggs afterwards. The facilitator guide and the
instructions page say that the bonus form clears itself.

**Served files stay neutral.** The script and styles describe what they do,
not which barrier they create.

### The third-batch eggs

| Identifier | Kind | Interaction | What a tester can find |
| :--- | :--- | :--- | :--- |
| `fan-club-name-autocomplete-wrong-purpose` | Defect | None | The name field has `autocomplete="email"`, so autofill offers an email address. |
| `fan-club-email-error-no-suggestion` | Defect | Submit an invalid email address | The error only says "Invalid input." and does not say how to fix it. |
| `fan-club-confirm-email-paste-blocked` | Defect | Paste into the field | Pasting into the confirmation field does nothing. |
| `fan-club-confirm-error-removed-on-focus` | Defect | Submit different addresses, then move to the field | The error disappears as soon as the field gets focus, before it can be read. |
| `fan-club-town-error-colour-only` | Defect | Submit without a town | The field and its label turn red. No text says what is wrong, and the error summary leaves it out. |
| `fan-club-membership-focus-moves-on-change` | Defect | Choose a membership level | Focus jumps to the next field, so arrow keys cannot move through the options. |
| `fan-club-fact-counter-assertive` | Defect | Type a goose fact | An assertive live region announces the remaining characters after every keystroke. |
| `fan-club-answers-cleared-after-error` | Defect | Submit with any mistake | Everything already typed is cleared, including the correct answers. |
| `fan-club-session-timeout-no-warning` | Defect | Wait two minutes | The form is cleared without a warning or a way to ask for more time. |
| `fan-club-error-summary-moves-focus` | Good egg | Submit with any mistake | The error summary takes focus and its links move focus to the fields. |
| `fan-club-name-error-associated` | Good egg | Submit without a name | The error is in text, starts with "Error:" and is connected to the field. |

### Third-batch acceptance criteria

- Every egg above has one source record and one pattern identity, and both
  check-sync commands exit 0.
- Each egg has a preservation test that performs the interaction. Pasting uses
  the real clipboard, and the time limit uses Playwright's clock.
- Each defect's recorded axe-core observation is checked against its own
  element, after the record's interaction steps.
- The journey still accepts empty answers, and `tests/journey.spec.js` is
  unchanged.
- The new page passes axe-core in its first state, apart from any declared
  egg, and is in the static-build, layout and base-path checks.
- The answer sheet lists every egg on its page with who is affected.
- The instructions page, worksheet and answer sheet stay free of automated
  WCAG 2.2 AA violations.

### Third-batch limitations

- No assistive-technology procedure has been run. How often a screen reader
  speaks the assertive counter, and whether it reads the vanishing error
  before it goes, are expectations, not observations.
- Browser autofill is not exercised. The autocomplete egg is checked from the
  markup only.
- Whether a failed submission on a single page counts as "the same process"
  for Redundant Entry (3.3.7) has not been independently reviewed. The record
  is a candidate.
- Two minutes is short enough to be found during a session, and long enough
  that the time limit may surprise testers who are working on the other eggs.

### Third-batch differences found during implementation

Recorded after implementation and compared with the plan above.

- **GOV.UK styles override the `hidden` attribute.** `.govuk-error-message`
  sets `display: block`, which beats the browser's rule for `hidden`, so every
  error message was visible before the form was submitted. A rule scoped to
  the fan club page restores `display: none` for hidden elements. The rest of
  the site is unchanged.
- **With only the town missing, there is no message anywhere.** The town error
  is colour-only and the summary leaves it out, so a submission whose only
  mistake is the town shows no summary and no text at all, and still clears
  every answer. This follows from two separate eggs and is not recorded as a
  third. The test for cleared answers includes a second mistake so that the
  summary appears, as its record says.
- **Control interaction steps are text.** In `known-controls/1`,
  `interactionSteps` is a list of instructions for people, not actions. The
  two good eggs describe the submission in words, and
  `tests/easter-eggs.spec.js` keeps a small map that performs it. The schema is
  unchanged.
- **The spec reuses the verifier's interaction runner.**
  `performInteractions` in `scripts/lib/defects/verify.mjs` is now exported.
  The per-egg axe-core check runs each record's interaction steps before the
  scan, and fails if a record with steps claims a default-state observation.
- **Pasting is tested in Chromium only.** The clipboard permission used by the
  paste test is granted only in Chromium, so that one test is skipped in
  Firefox and WebKit. The other fan club tests are not browser-specific, but
  they were run locally in Chromium only.
- **Page weight.** The batch adds 179 bytes of uncompressed CSS to the shared
  stylesheet and 156 bytes to the confirmation page. The fan club page is
  7.3 KB of HTML and a 5.4 KB script, uncompressed and loaded only on that
  page.

## Fourth batch: every WCAG 2.2 success criterion

### Problem

The maintainer asked for enough eggs that every WCAG 2.2 success criterion is
represented, including the obsolete 4.1.1 Parsing. The maintainer also asked
for the answer sheet to say which success criteria, if any, apply to each
egg, and suggested using the classic *Hinterland Who's Who* film about the
Canada goose.

Before this batch, barriers in the goose exercise failed 27 of the 87
criteria: the 86 in WCAG 2.2 and 4.1.1. Most of the gaps were time-based
media, pointer input, authentication, consistency across pages and the AAA
criteria.

### Classification and approval

- **Category:** intentional defect, plus specimens for criteria that cannot
  safely or honestly be failed.
- **Approval:** requested by the repository maintainer in the same
  conversation as the first three batches.
- **Schemas:** unchanged. A new source file,
  `data/wcag-22-success-criteria.json`, lists each criterion's number, name,
  level and Understanding document, so the answer sheet can name them. It is
  build input, not a published contract.
- **Non-goal changed:** [BACKLOG.md](BACKLOG.md) listed third-party embeds as a
  non-goal. The maintainer asked for a YouTube film, so the page loads the
  player only when someone asks for it (see below).

### What stays unchanged

- The original journey, its lack of validation and the clean date page.
- Every earlier egg and identifier. Three earlier eggs gain an extra
  criterion where it genuinely applies: both images of text also fail 1.4.9
  Images of Text (No Exception), and the fan club time limit also fails 2.2.3
  No Timing.
- Hazardous flashing is still a non-goal. Nothing in the site flashes.

### Design decisions

**Three more bonus pages.** Each groups related criteria, so a tester can
practise one kind of check at a time:

- **The Hinterland film** (`/steps/goose-video/`), linked only from the facts
  page: time-based media, consistency and status messages.
- **The goose pond** (`/steps/goose-pond/`), linked from the confirmation
  page: pointer, keyboard, motion, focus, reflow and timing.
- **Sign in to the fan club** (`/steps/sign-in/`), linked from the fan club
  form: authentication, help and error prevention.

A short "goose menu" is repeated on all three, so that Bypass Blocks,
Consistent Navigation and Consistent Help can be tested across pages.

**The film loads only when asked.** The page shows a local poster and a
button. YouTube's privacy-enhanced player (`youtube-nocookie.com`) is inserted
only when the button is pressed, and the page says that playing loads
YouTube. No request goes to YouTube on page load, which protects privacy and
saves the player's download for people who do not play the film. The play
button is itself an egg: it jumps to the top of the frame while it is pressed,
so a mouse or touch release lands on the poster and the click never happens.
Only keyboard users can start the film. No success criterion covers a control
that moves away from the pointer, so it is recorded as a usability concern. The film is
embedded, not copied. The page provides no captions, transcript, audio
description or sign language. Whether YouTube offers automatic captions for
this upload is outside the page's control and was not checked; unreviewed
automatic captions are not sufficient.

**Generated audio, not recordings.** The audio clips are made with ffmpeg from
synthesized speech and tones, so they have no licence questions and stay
small. "Goose radio" is speech over music that is almost as loud as the
voice, with no transcript. A short chorus of honks starts by itself when the
film page opens; browsers that block sound until the user interacts start it
at the first key press or click.

**Specimens where a real failure would be unsafe or untrue.** Four criteria
are represented by declared specimens, not by barriers:

- 2.3.1 and 2.3.2 (flashes). The pond page says its celebration fireworks
  are switched off and describes how they flashed. No flashing code is
  included at all, because a real flashing egg could cause seizures.
- 1.2.4 and 1.2.9 (live media). The film page announces live streams that
  would have no captions or transcript. A static site has no live media, so
  the criteria cannot really be failed.

Specimens are recorded as `exploratory`, with an `informational` WCAG status,
and the answer sheet calls them specimens.

**4.1.1 Parsing is recorded as obsolete.** The pond page has duplicate `id`
values, a duplicated attribute and mis-nested elements. These fail 4.1.1 as
written in WCAG 2.0 and 2.1. WCAG 2.2 removed the criterion because browsers
repair such markup consistently, which the egg demonstrates.

**AAA failures are best practice.** The project targets AA, so an egg that
fails only AAA criteria is classified `best-practice` with a `candidate`
status, as the parallax egg already is.

**The answer sheet names the criteria.** Each egg now lists every criterion it
maps to, with its name and level, and says whether it is a candidate failure,
related but not failed, or a specimen. An egg with no mapping says that no
WCAG 2.2 success criterion applies. A new coverage table lists all 87
criteria and the barriers that fail each one, including the original issues.

**Warnings first.** The film page plays sound, and the pond page has a
keyboard trap and pop-ups. The instructions page warns about sound and
pop-ups, and the facilitator guide says how to leave the trap.

### The fourth-batch eggs

| Page | Identifier | Criteria |
| :--- | :--- | :--- |
| Hinterland film | `video-captions-missing` | 1.2.2 |
| Hinterland film | `video-alternatives-missing` | 1.2.3, 1.2.5, 1.2.6, 1.2.7, 1.2.8 |
| Hinterland film | `video-radio-speech-over-music` | 1.2.1, 1.4.7 |
| Hinterland film | `video-chorus-plays-automatically` | 1.4.2 |
| Hinterland film | `video-live-streams-specimen` | 1.2.4, 1.2.9 (specimen) |
| Hinterland film | `video-about-without-headings` | 2.4.10 |
| Hinterland film | `video-help-link-renamed` | 3.2.4 |
| Hinterland film | `video-saved-message-silent` | 4.1.3 |
| Hinterland film | `video-menu-order-changed` | 3.2.3 |
| Hinterland film | `video-one-way-in-no-location` | 2.4.5, 2.4.8 |
| Hinterland film | `video-play-button-moves-when-pressed` | None (2.5.2 related) |
| Goose pond | `pond-menu-not-bypassable` | 1.3.6 (2.4.1 disputed) |
| Goose pond | `pond-cards-swipe-only` | 2.5.1, 2.1.1 |
| Goose pond | `pond-honk-on-press` | 2.5.2 |
| Goose pond | `pond-shake-to-scatter` | 2.5.4 |
| Goose pond | `pond-feed-touch-only` | 2.5.6, 2.1.1 |
| Goose pond | `pond-drag-only` | 2.5.7, 2.1.1 |
| Goose pond | `pond-zoom-targets-tiny` | 2.5.8, 2.5.5 |
| Goose pond | `pond-game-keyboard-trap` | 2.1.2 |
| Goose pond | `pond-single-key-shortcuts` | 2.1.4 |
| Goose pond | `pond-flight-path-drawing` | 2.1.3 |
| Goose pond | `pond-landscape-only` | 1.3.4 |
| Goose pond | `pond-tooltip-not-hoverable` | 1.4.13 |
| Goose pond | `pond-search-focus-jumps` | 3.2.1 |
| Goose pond | `pond-sensory-instructions` | 1.3.3 |
| Goose pond | `pond-sound-switch-low-contrast` | 1.4.11 |
| Goose pond | `pond-banner-hides-focus` | 2.4.11, 2.4.12 |
| Goose pond | `pond-focus-ring-thin` | 2.4.13 |
| Goose pond | `pond-fact-pop-up-interrupts` | 2.2.4, 3.2.5 |
| Goose pond | `pond-notices-need-sideways-scrolling` | 1.4.10 |
| Goose pond | `pond-call-label-mismatch` | 2.5.3 |
| Goose pond | `pond-credit-contrast-below-aaa` | 1.4.6 |
| Goose pond | `pond-markup-errors` | 4.1.1 (obsolete) |
| Goose pond | `pond-feeding-steps-reversed` | 1.3.2 |
| Goose pond | `pond-fireworks-specimen` | 2.3.1, 2.3.2 (specimen) |
| Sign in | `sign-in-password-paste-blocked` | 3.3.8 |
| Sign in | `sign-in-picture-challenge` | 3.3.9, 1.1.1 |
| Sign in | `sign-in-membership-number-unexplained` | 3.3.5 |
| Sign in | `sign-in-note-lost-after-time-out` | 2.2.5, 2.2.6 |
| Sign in | `sign-in-cancel-without-confirmation` | 3.3.4, 3.3.6 |
| Sign in | `sign-in-help-moved` | 3.2.6 |
| Canada goose facts | `facts-unusual-words` | 3.1.3 |
| Canada goose facts | `facts-reading-level` | 3.1.5 |
| Canada goose facts | `facts-heteronym-lead` | 3.1.6 |
| Canada goose facts | `facts-read-more-links` | 2.4.9 |
| Canada goose facts | `facts-tip-clipped-by-spacing` | 1.4.12 |

### Fourth-batch acceptance criteria

- Every one of the 87 criteria has at least one barrier in the exercise that
  is a claimed or candidate failure of it, except the four specimen-only
  criteria named above. A test enforces this and names the four. (The
  [mapping review](WCAG-MAPPING-REVIEW.md) later left 2.4.1, 2.4.3 and 3.3.2
  with only disputed or related barriers, and the test named those too, until
  the [sixth batch](#sixth-batch-bypass-blocks-focus-order-and-labels) added
  barriers that fail them.)
- Every egg has one source record, one pattern identity and a preservation
  test that performs its interaction. Both check-sync commands exit 0.
- No request goes to YouTube until the play button is pressed. Tests never
  contact YouTube.
- Nothing flashes. The firework specimen's animation is never applied.
- The answer sheet names every mapped criterion with its level, and its
  coverage table lists all 87.
- The instructions page, worksheet and answer sheet stay free of automated
  WCAG 2.2 AA violations, at 320 CSS pixels too.

### Fourth-batch limitations

- No assistive-technology procedure has been run.
- Several mappings are judgements that need review, for example 2.4.1 when
  headings are present, 2.4.5 for a small set of pages and 1.2.7 without
  measuring the film's pauses.
- Touch, device motion and orientation are emulated in Chromium, not tested
  on a phone.
- The film itself, its captions and YouTube's player are third-party content
  and were not evaluated.

### Fourth-batch differences found during implementation

Recorded after implementation and compared with the plan above.

- **The play button first missed clicks by accident.** GOV.UK buttons move
  down 2 pixels while pressed. On a button positioned over the poster, that
  rule moved the whole button, so mouse clicks were lost. The first fix
  wrapped the button so that it stayed put. The maintainer then pointed out
  that a control the mouse cannot use is a barrier worth keeping, so the
  wrapper was removed and the jump is now declared in the page's own styles
  and recorded as `video-play-button-moves-when-pressed`.
- **The play button barrier depends on the browser engine.** CI runs the
  tests in Firefox and WebKit as well, and WebKit behaved differently. In 30
  mouse presses per engine, held for 120 ms, none started the film in
  Chromium or Firefox, and all 30 did in WebKit. WebKit probably re-checks
  hover once the button moves and drops its pressed state, so the button
  returns under the pointer. This was seen in Playwright's WebKit build on
  Linux, not in Safari. The cause is kept, because a barrier that only some
  browsers show is a reason to test in more than one. The record says so, and
  in WebKit the test checks only that the pressed style is present.
- **Two eggs changed shape before they were recorded.** The reflow egg is a
  fixed-width box of pond notices, not a map, because a map would have needed
  a third-party tile service. The 3.3.5 egg is a membership number with no
  explanation, not unexplained password rules, because the password field
  already carries the paste egg. Both identifiers were chosen before the
  records were first generated, so no published identifier changed.
- **The first pop-up appears after 20 seconds**, then every 45 seconds. The
  verifier waits up to 30 seconds for an interaction step, so a later first
  pop-up could not be verified.
- **The fireworks specimen has no animation at all.** The hidden element
  carries its flash rate as data attributes for the record. A test checks
  that the stylesheet has no firework keyframes and that the page runs no
  animations.
- **Audio needed two verifier changes.** An `audio` element without controls
  is never drawn, so the verifier no longer reports it as hidden, and records
  that as evidence. Playwright's ARIA snapshot leaves out `audio` and `video`
  elements even when their controls show, so the locator test accepts an
  empty snapshot for media, but still requires the snapshot to be captured.
- **The verifier leaked environments between records.** `npm run
  defects:verify` reused one browser page, so a record with no declared
  environment inherited the viewport of the record before it. Two pond eggs
  were reported as hidden because the previous record set a portrait viewport.
  Each record now gets a fresh browser context. The Playwright specs were
  never affected, because each test has its own page.
- **Playwright's `focus()` calls `focus()` twice.** The search field moves
  focus away only on the first focus, so the test reaches it with a real
  click and with Tab.
- **Automated results.** With the project's tags, axe-core 4.14.1 reports
  `label-content-name-mismatch` on "Call the geese" and needs review on the
  self-starting chorus (`no-autoplay-audio`). Every other fourth-batch egg is
  not detected. An exploratory scan that added the `wcag22a` and `wcag22aa`
  tags also reported `target-size` on the zoom buttons.
- **A surrounding-page finding was fixed.** That WCAG 2.2 scan, at 320 CSS
  pixels, reported `target-size` on two links in the instructions page's list
  of other exercises. The list predates this batch and is not an egg, so it
  now uses GOV.UK's spaced list, and the scan is clean.
- **The film is an individual's upload.** The suggested YouTube copy appears
  to have been uploaded by a member of the public, not by the film's rights
  holder. The maintainer may prefer to link an official copy; only the
  `data-video-id` attribute would change. (Resolved in the follow-up below:
  the page now uses the official upload.)
- **Page weight.** The shared stylesheet grows by about 9.1 KB minified, or
  1.5 KB gzipped, on every page. The three new pages are 5.4 to 10.0 KB of
  HTML and 2.0 to 9.5 KB of script each, uncompressed, loaded only on those
  pages. The audio adds 122 KB in three files. Goose radio and the honk load
  only when played; the 40 KB chorus loads when the film page opens. Nothing
  is fetched from YouTube until the film is played.

## Follow-up: mapping review, official film and WCAG 2.2 scan

### Problem

After the fourth batch, the maintainer asked for three things:

- review the WCAG mappings, as a priority;
- use the National Film Board's *Modern Goose* or an official copy of the
  Hinterland film instead of an individual's upload;
- add the WCAG 2.2 tags to the automated axe-core scans.

### Classification and approval

- The mapping review is a data change to intentional defects. It changes
  statuses, notes and classifications, never the barriers. The maintainer
  asked for it. It is recorded in
  [WCAG-MAPPING-REVIEW.md](WCAG-MAPPING-REVIEW.md).
- The film swap changes which video an intentional defect embeds. The barrier
  (no captions, no audio description, no text alternative on the page) stays
  the same.
- The scan change is ordinary application work. It can reveal new findings
  on surrounding pages, which must be fixed, and new detections of
  intentional defects, which must be recorded and not fixed.

### What stays unchanged

- Every barrier, page layout, identifier and fingerprint.
- The film page's heading, iframe title, poster and privacy notice. Nothing
  is fetched from YouTube until the play button is pressed.
- Scans that already include WCAG 2.2 tags.

### Design decisions

**The official Hinterland upload, not *Modern Goose*.** The film page now
embeds the Canada goose film from the Hinterland Who's Who channel on
YouTube (`EUd9vtS9yMI`), the same copy that hww.ca embeds on its Canada goose
page. *Modern Goose* (Karsten Wall, National Film Board of Canada, 2022, 22
minutes) was considered. From the build environment, which is outside
Canada, the NFB player offered only the trailer, with the film to rent or
buy, and its embed loads Google Tag Manager. Most people doing the exercise
could not have watched it.

**Captions are still not checked.** YouTube could not be queried for the
upload's caption tracks from the build environment. Whether the player offers
reviewed captions is an open question in the mapping review. If it does,
`video-captions-missing` should be withdrawn or reworded.

**One shared list of axe-core tags.** Each spec had its own copy of the tag
list. A shared module, `tests/support/axe-tags.js`, now gives the WCAG 2.2 A
and AA tags (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22a`,
`wcag22aa`), with and without `best-practice`. axe-core 4.14.1 has no rule
tagged `wcag22a`, and only `target-size` is tagged `wcag22aa`, so the change
adds one rule. `wcag22a` is listed anyway, because axe-core accepts a tag that
no rule uses, and a later release that adds Level A rules will then be picked
up.

**What the new rule is expected to find.** The exploratory scan in the fourth
batch found `target-size` only on the pond zoom buttons, which are the
`pond-zoom-targets-tiny` egg. That egg's observation changes from not
detected to detected. Any finding on a surrounding page is a regression and
is fixed.

### Acceptance criteria

- Every mapping status, note and classification change is listed in the
  mapping review, with its reason. No mapping is `confirmed`.
- The answer sheet's coverage list shows failing, specimen, disputed and
  related barriers for each criterion, and its count matches the registry.
- The film page embeds `EUd9vtS9yMI` and still makes no request to YouTube
  before the play button is pressed.
- Every axe-core scan in the Playwright specs that used the WCAG 2.1 tags
  also uses `wcag22aa`.
- The full suite passes in Chromium, Firefox and WebKit, and both check-sync
  commands exit 0.

### Limitations

- The mapping review is not independent, and no assistive technology was
  used.
- The official upload's captions and audio content were not reviewed.
- axe-core's WCAG 2.2 coverage is one rule. A clean WCAG 2.2 scan is not
  evidence of WCAG 2.2 conformance.

### Follow-up differences found during implementation

Recorded after implementation and compared with the plan above.

- **The review changed more than the eggs.** It also corrected original
  issues, laboratory fixtures and one resources-page defect. Five eggs changed
  classification: three became usability concerns, `pond-menu-not-bypassable`
  became best practice with 2.4.1 disputed, and `pond-fact-pop-up-interrupts`
  gained 3.2.5. Coverage fell from 83 to 80 of the 87 criteria.
- **Two sentences about the film were reworded.** The about section said what
  the film shows, which was written for the earlier upload and could not be
  checked for the official one, because YouTube refused requests from the
  build environment. It now says only that the film introduces the Canada
  goose and is on the series' own channel. The section still has five
  paragraphs with no headings, so its egg is unchanged.
- **The first build after a data change used the old registry.** `npm run
  build` builds the goose pages before it regenerates the registry, so the
  answer sheet showed the previous mappings until a second build. This is
  older than the follow-up. It was later fixed: the build now regenerates
  both registries before the goose pages (see
  [DEFECT-DATA.md](DEFECT-DATA.md#validate-and-regenerate)).
- **The new rule found only the planned egg.** With the shared tag list,
  `target-size` was reported on the pond page and nowhere else in the
  Chromium run. The pond's baseline entry and the zoom egg's observation were
  updated together.
- **The baseline capture tool keeps its old tags.** `tests/tools/capture.mjs`
  reproduces how the original baseline was captured, so it was not changed.

## Fifth batch: harm warnings and the goose walk

### Problem

The maintainer asked for:

- a clear warning before any page or action that might cause harm, such as
  flashing or animation, with the barriers left on the page;
- a date picker where the date must follow a given format that is easy to get
  wrong, and where the validation error is never shown.

The date page is the one journey page kept free of issues, and the facilitator
guide uses it to ask why a clean page is useful. The maintainer chose a new
bonus page for the date picker, so the date page stays clean.

### Classification and approval

- **Warnings:** surrounding UI added to exercise pages. They change no
  barrier. The warnings themselves must meet WCAG 2.2 AA.
- **Goose walk:** intentional defect on a new bonus page. Requested by the
  maintainer, who chose the new page in this conversation.
- **Schemas:** unchanged.

### What stays unchanged

- Every barrier. A warning is not a mechanism: it does not pause, stop, hide
  or turn anything off. The eggs for 1.4.2 (sound), 2.2.2 (moving content),
  2.2.4 (interruptions), 2.3.3 (animation from interactions) and 3.2.5
  (change on request) still fail.
- The pond page does not say how to leave the keyboard game. Stating the exit
  method would satisfy 2.1.2. The instructions page keeps its existing advice
  that you may need to reload the page, and the facilitator guide still gives
  the exit.
- The clean date page, and the original journey's lack of validation. The
  goose walk is not part of the journey.
- Nothing flashes. The pond fireworks stay a specimen.
- The text of the homoglyph link on the confirmation page. Its hazard note goes
  after the link, not inside it.

### Design decisions

**One warning pattern.** Every warning uses GOV.UK warning text
(`govuk-warning-text`) with the visually hidden word "Warning", as the facts
page already does. Each one says what happens, when, and whether it can be
stopped. None says how to work around the barrier.

**Warn before the hazard, on the way in.** A warning at the top of a page
comes too late for sound that starts when the page opens. So the link into
each page also names the hazard, and the instructions page lists them all.

| Hazard | Page | Warned |
| :--- | :--- | :--- |
| Looping goose animation that cannot be paused | Confirmation | Check your answers, above Continue; instructions |
| Animals move across the page as you scroll | Goose facts | Top of the page (existing); after the link on the confirmation page; instructions |
| Honking starts when the page opens and cannot be stopped | Hinterland film | Link on the facts page (existing); top of the page; instructions |
| Honking, pop-ups that take focus, and a keyboard game that holds focus | Goose pond | Link on the confirmation page (existing); top of the page; instructions |
| A spinner and a list that changes every 3 seconds | Laboratory motion pages | Top of each page; laboratory index |

The fan club time limit is not a safety hazard, but it stays in the
instructions list so that the list covers everything that might catch someone
out.

**Flashing.** Nothing on the site flashes, and no flashing egg will be added.
A warning does not protect someone who is already looking at the screen, and
in a workshop a projected flash reaches everyone in the room. The confirmation
page GIF was measured to check that it is motion and not a flash: at most
2.9% of its 352 × 264 pixels change relative luminance by 0.1 or more between
frames, far below the area of a 341 × 256 pixel rectangle used by the general
flash threshold. This is the project's own estimate, not an analysis with a
photosensitive epilepsy tool.

**The goose walk** (`/steps/goose-walk/`) is linked from the confirmation page.
It asks one question, the date of the walk, with a hint that gives the format:
day/month/year, for example 18/04/2027.

- A calendar icon beside the field opens a month grid. Picking a day writes the
  date in exactly the right format. The icon is a `span` with a click handler:
  it has no role, no name and no place in the tab order, and the days are
  `div` elements. Mouse users get the format right without thinking about it;
  keyboard, screen reader, voice and switch users have to type.
- A typed date must be two digits, two digits and four digits, separated by
  slashes. "1/4/2027", "18-04-2027", "18 4 2027" and "2027-04-18" are refused.
- When a date is refused, the only change is the colour of the field's border,
  from near-black to dark red (`#8b0000`), at the same width. The two colours
  differ by about 1.9:1, so the change is in hue, not lightness. There is no
  message, no `aria-invalid`, no focus movement and no announcement. The form
  is not sent, and nothing says why.
- A correct date shows a confirmation in a status message, which conforms.
- Without JavaScript, the form reloads the page with no check and no barrier.

### The fifth-batch eggs

| Page | Identifier | Criteria |
| :--- | :--- | :--- |
| Goose walk | `walk-date-error-silent` | 3.3.1, 3.3.3, 1.4.1 |
| Goose walk | `walk-calendar-not-a-control` | 4.1.2 (2.1.1 related, not failed) |

- 3.3.1: the error is detected automatically but not described in text.
- 3.3.3: the required format is known, but no suggestion is made.
- 1.4.1: the error is shown by a colour change only (failure technique F81).
- 4.1.2: script turns a `span` into a control without a role or name (F59).
- 2.1.1 is related, not failed: the date can still be typed, and F54 applies
  only when pointer events are the only way to perform the function.

### Fifth-batch acceptance criteria

- Each hazardous page has a GOV.UK warning before the hazard in reading order,
  and each journey link into the film, pond and facts pages names the hazard.
- The instructions page lists every hazard by page inside a warning.
- No warning on the pond page names a way out of the keyboard game.
- Every barrier the warnings describe is still present, and the existing
  preservation tests pass unchanged.
- Nothing flashes, and the fireworks test still passes.
- On the goose walk, a wrongly formatted date leaves no new text, no
  `aria-invalid`, focus where it was, and only the border colour changed. A
  correct date shows the confirmation. The calendar icon has no role, name or
  `tabindex`, and picking a day writes a DD/MM/YYYY date.
- Both eggs have records, pattern identities, a dated axe-core observation
  and cited tests. The answer sheet lists the goose walk and its eggs, and
  "five bonus pages" becomes six wherever it is stated.
- The warnings and the goose walk add no axe-core findings outside the eggs,
  and no egg overflows at 320 CSS pixels.

### Fifth-batch limitations

- No assistive technology was used.
- No photosensitive epilepsy analysis tool was run. The GIF measurement is an
  estimate.
- A warning helps only people who read it before the hazard. Someone who
  follows a direct link to the film page hears the honking before they can
  read anything.

### Fifth-batch differences found during implementation

- **The goose walk form needed `stopPropagation()`.** The site-wide session
  script listens for every form submission and moves to the form's action.
  Without stopping the event, a refused date still left the page. The fan club
  and sign-in scripts already do the same.
- **A film test needed to scroll.** The new sound warning pushed the play
  button below the 720-pixel test viewport, so the test that checks the button
  moves away from the pointer failed. The test now scrolls the button into
  view first. The barrier is unchanged.
- **The sibling services changed too.** The React, Vue and Web Components
  services (`/hedgehog/`, `/wombat/` and `/paca/`) showed the ACT experiment
  box at their bare addresses. There it caused unintended findings: an unnamed
  button on two services and an invalid role on the third. The box now
  appears only at a test-case address, with its explanation folded into a
  closed `details` element, and each service has a decorative illustration.
  See [FRAMEWORK-PARITY.md](FRAMEWORK-PARITY.md#where-the-experiment-appears).
- **AAA scans found one recorded egg.** With the AAA tags, axe-core reports
  `color-contrast-enhanced` on the pond credit, which
  `pond-credit-contrast-below-aaa` already records. Its observation now says
  so. The `identical-links-same-purpose` rule passes the three "Read more"
  links that `facts-read-more-links` keeps, and that is recorded too. Every
  page also has `color-contrast-enhanced` from the GOV.UK link colour; see
  [ACCESSIBILITY-TESTING-BOUNDARIES.md](ACCESSIBILITY-TESTING-BOUNDARIES.md#aaa-scans).
- **The catalogue was wider than 320 pixels.** Long fingerprint hashes did not
  wrap, which was the case before this batch. They now wrap, and the new
  summary tables fit.
- **The locator verifier needed a new kind of empty snapshot.** The calendar
  icon is a `span` with no role, no name and only a hidden picture inside, so
  its accessibility snapshot is empty, and the locator test reported that as a
  capture failure. The verifier now records `emptyGeneric: true` for a `span`
  or `div` with no role, name or exposed content, and the test expects an
  empty snapshot only then. The absence is the barrier, as it is for
  `ariaHidden` and `presentational`.

## Sixth batch: bypass blocks, focus order and labels

### Problem

The [mapping review](WCAG-MAPPING-REVIEW.md) left three success criteria with
only disputed or related barriers:

- **2.4.1 Bypass Blocks:** the goose menu comes before the `h1`, which may
  count as a way past it.
- **2.4.3 Focus Order:** the start page's focus order differs from its visual
  order, but the three links are independent.
- **3.3.2 Labels or Instructions:** every field has a visible label.

The review proposed new barriers for them. The maintainer agreed on
2026-12-21, and asked that they be recorded like every other barrier.

### Classification and approval

- **The three barriers:** intentional defects on the bonus pages, approved
  by the maintainer.
- **The answer sheet, worksheet and documentation:** surrounding UI and
  documentation, updated to match.
- **Schemas and fingerprint contracts:** unchanged. Two new pattern
  identities are added; the bypass barrier reuses `bypass-block-inside-main`.

### What stays unchanged

- `pond-menu-not-bypassable` stays disputed, and the goose menu stays before
  the `h1` on the pond, film and sign-in pages. Comparing the two menus is a
  debrief question: one may be bypassed by its heading, the other cannot.
- The related mappings of `start-dom-visual-order`, `goose-type-placeholder`
  and `sign-in-membership-number-unexplained`.
- The goose walk's silent date refusal and its mouse-only calendar.
- The shared navigation and its skip link, which still work on every page.
- The clean date page in the journey.

### Design decisions

None of the three relies on a judgement about whether something else on the
page is enough. Each one fails the check of a W3C failure technique or meets
none of the sufficient techniques.

**A fan club menu after the heading (2.4.1).** The fan club, sign-in and goose
walk pages get the same "Fan club" menu: a `div` holding the words "Fan club"
and a list of four links (Join the fan club, Sign in, Book a goose walk and
Instructions), with `aria-current="page"` on the current page. It comes
after the `h1` and before the form, inside the main content. On the sign-in
page it also comes after the hidden "signed out" banner, so that the banner's
heading never sits between the menu and the `h1`. The skip link lands before
the `h1`, and nothing after the menu lets anyone move past it:

- no heading comes between the menu and the form (H69 does not apply);
- the menu is not a `nav`, and the forms have no name, so there is no
  landmark to move to (ARIA11 does not apply);
- no link goes to the end of the menu or to the form (G1, G123 and G124 do
  not apply), and the menu cannot be collapsed (SCR28 does not apply).

After a failed submission, the fan club error summary links straight to the
fields. That helps only after an error, so the page still fails before one.

The menu is the same on all three pages, so it is consistent (3.2.3). It has
no help link, so 3.2.6 is unaffected. Like the goose menu, it is not marked as
navigation, which is recorded under 1.3.6. None of its links goes to a page
with a hazard, so no new warning is needed.

**Book a place comes first (2.4.3).** The goose walk's "Book a place" button
gets `tabindex="1"`. A positive value puts it before every other element, so
the first Tab on the page focuses the button: before the skip link, the site
navigation, the Back link, the fan club menu and the question it sends. After
the last field, Tab moves on to the footer, because the button has already had
its turn. Pressing Enter in a field still sends the form. Failure technique
F44 applies: the tab order set by `tabindex` does not follow the relationships
in the content.

The skip link becomes the second stop on this page. It still works and the
header is still a landmark, so this is recorded under 2.4.3, not 2.4.1.

**Phone boxes with no label (3.3.2).** After the date question, the goose walk
gets three text boxes laid out as `( ___ ) ___ - ____`, for 3, 3 and 4 digits.
There is no visible label, legend, hint or instruction: the only text near
them is the brackets and the dash. Nothing says what the number is for. Each
box has an `aria-label` ("Area code", "First 3 digits of phone number" and
"Last 4 digits of phone number") and the correct `autocomplete` token, so
automated label checks pass. Failure technique F82 applies: the set of fields
has no visible text label and no instructions. The boxes are optional and the
page's script ignores them.

### The sixth-batch eggs

| Page | Identifier | Criteria |
| :--- | :--- | :--- |
| Fan club (also sign-in and goose walk) | `club-menu-not-bypassable` | 2.4.1, 1.3.6 |
| Goose walk | `walk-button-focused-first` | 2.4.3 |
| Goose walk | `walk-phone-boxes-unlabelled` | 3.3.2 |

### Sixth-batch acceptance criteria

- The fan club, sign-in and goose walk pages have the same fan club menu
  after the `h1` and before the form, inside `main`, in a `div` that is not
  inside a landmark of its own, with the same four links in the same order.
- On those pages, no heading, landmark or link comes between the menu and the
  first form field. After the skip link, a keyboard user passes the Back link
  and all four menu links before reaching the form.
- On the goose walk, the first Tab focuses "Book a place", the second focuses
  the skip link, and Tab from the last phone box does not reach the button.
  No other page has a positive `tabindex`.
- The phone boxes have no `label` element, no `fieldset`, no hint and no
  visible text near them apart from the brackets and dash. Each box has an
  accessible name and the right `autocomplete` token.
- Each egg has a source record, a pattern identity, a dated axe-core
  observation and a cited preservation test. Both check-sync commands exit 0.
- The answer sheet lists the eggs and counts 83 of the 87 criteria as failed.
  The coverage test no longer names 2.4.1, 2.4.3 and 3.3.2 as uncovered.
- The existing preservation tests pass. The calendar test still shows that the
  calendar is not in the tab order.
- The eggs add no automated findings apart from what their records describe,
  and nothing overflows at 320 CSS pixels.

### Sixth-batch limitations

- No assistive technology was used.
- The mappings are candidates. No independent reviewer has checked them.
- Screen readers usually offer their own commands to move by form field or by
  list. These are not a mechanism the page provides, and they do not help
  keyboard users who do not use a screen reader. This was not observed.
- WCAG implies that a block must repeat across a set of pages. The three fan
  club pages share the menu and the site navigation, which is taken to make
  them a set.

### Sixth-batch differences found during implementation

- **axe-core reports one of the three.** Its `tabindex` rule, which is tagged
  best practice and not with a WCAG criterion, reports the positive value on
  "Book a place". The egg's observation records it, and the goose walk entry
  in `tests/baseline/axe.json` now lists `tabindex`. The menu and the phone
  boxes add no findings: every box passes `label`.
- **The calendar test needed a new next stop.** It showed that the calendar is
  not in the tab order by checking that Tab from the date reaches the button.
  The button now comes first on the page, so the test checks that Tab from the
  date reaches the first phone box instead. The calendar is unchanged.
- **Sign-in has both menus.** The goose menu comes before the `h1` and the fan
  club menu after it, so a keyboard user passes nine menu links before the
  membership number. The test records the whole sequence.
- **The answer sheet named only five bonus pages.** Its introduction left out
  the goose walk, which the fifth batch added. It now names all six.

## Related documents

- [CONTRIBUTING-DEFECTS.md](CONTRIBUTING-DEFECTS.md)
- [ACCESSIBILITY-TESTING-BOUNDARIES.md](ACCESSIBILITY-TESTING-BOUNDARIES.md)
- [CONTROLS.md](CONTROLS.md)
- [KNOWN-DEFECTS.md](KNOWN-DEFECTS.md) and [KNOWN-CONTROLS.md](KNOWN-CONTROLS.md)
