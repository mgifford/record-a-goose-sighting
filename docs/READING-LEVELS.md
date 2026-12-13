# One message at seven reading levels

The maintainer asked for examples of the same content written at reading
levels from grade 6 to post-doctoral. This page plans and records the
reading-levels page at `/reading-levels/`.

## Classification

- **Category:** surrounding UI. The page is teaching material, not an exercise
  page. It targets WCAG 2.2 AA, and AAA where practical, including 3.1.3
  Unusual Words and 3.1.5 Reading Level.
- **Approval:** requested by the maintainer.
- **Schemas:** unchanged. The passages live in `data/reading-levels.json`,
  which is build input and not a published contract.

## What stays unchanged

The facts page egg `facts-reading-level` fails 3.1.5 because a 48-word sentence
about V-formation flight has no simpler version. The reading-levels page must
not fix that egg:

- it is not linked from the facts page;
- its topic is not V-formation flight, moulting or anything else on the facts
  page.

## Design

**One message, seven versions.** Each version says the same four things about
why the service asks when you saw the goose:

1. We ask for the date of your sighting.
2. Dates show when geese arrive and leave.
3. Many dates over many years can show whether that timing is changing.
4. A wrong date can mislead, so give the date you are most sure of.

The topic belongs to the journey, needs no citations, and makes no claim that
needs checking beyond general knowledge about migration records.

**Levels and target bands.** Each version has a target band on the
Flesch–Kincaid grade scale:

| Level | Target band |
| :--- | :--- |
| Grade 6 | 5 to below 7 |
| Grade 8 | 7 to below 9 |
| Grade 10 | 9 to below 11 |
| Grade 12 | 11 to below 13 |
| Undergraduate | 13 to below 16 |
| Graduate | 16 to below 19 |
| Post-doctoral | 19 or more |

The scale is a convention. A grade above 12 stands for years of study after
secondary school, not a school grade.

**How the score is measured.** `scripts/lib/readability.mjs` counts sentences,
words and syllables and applies the Flesch–Kincaid grade formula:

```text
0.39 × (words ÷ sentences) + 11.8 × (syllables ÷ words) − 15.59
```

Syllables are counted with a documented heuristic (vowel groups, with
adjustments for a silent final "e" and some common endings). Other tools count
syllables differently, so their scores can differ by a grade or so. The build
fails if a passage falls outside its band, and the page shows the measured
grade, the number of words and sentences, the average sentence length and the
share of words with three or more syllables.

**What the page explains.**

- What changes between levels: sentence length, word length, abstract nouns,
  the passive voice and jargon.
- WCAG 3.1.5 asks for supplemental content, or a version, that needs no more
  than lower secondary education (about 7 to 9 years of school) when text
  needs more. The grade 6 and grade 8 versions are within that level.
- Readability formulas count sentences and syllables. They do not measure
  whether a reader understands, and they are no substitute for testing with
  people.

**A glossary.** The higher levels use technical words, such as "phenology".
The page defines each of them in a glossary, which meets 3.1.3 for the page
itself. Abbreviations are written out.

**Links in.** The worksheet's language tips and the answers page link to the
page. The facts page does not.

## Acceptance criteria

- Seven passages, each within its target band, measured by
  `scripts/lib/readability.mjs` at build time and by a test.
- The measured grade rises from each level to the next.
- The page shows each passage's measures, explains the formula and its limits,
  and has a glossary for every technical term used in the higher levels.
- The page is linked from the worksheet and the answers page, and not from the
  facts page.
- The page has no axe-core findings with the WCAG 2.2 A and AA tags, does not
  overflow at 320 CSS pixels, and its AAA findings are recorded in the AAA
  baseline.

## Differences found during implementation

- **Measured grades.** At build time the passages measure 6.0, 8.5, 10.6,
  12.1, 14.4, 18.2 and 28.3. The first drafts of the grade 12, undergraduate
  and graduate passages measured two to five grades too high. Splitting long
  sentences and choosing shorter words brought them into band. Writing to a
  band took several rounds of measuring, which is worth knowing before
  promising a reading level.
- **Band format.** Each band is stored as `{ "min": 5, "below": 7 }`, and
  `below` is `null` for the post-doctoral level. `below` makes it clear that
  the upper limit is not part of the band.
- **The page also shows** the share of words with three or more syllables, as
  "Long words".
- **Glossary.** It has 18 entries. "Spatial coverage" was added after a review
  of the post-doctoral passage. A test checks that each technical word in a
  fixed list is in the glossary, and that every glossary entry is used in a
  passage.
- **Links.** The worksheet link is one of the Easter-egg hunt questions: "Is
  any text harder to read than it needs to be?" The answers page link is under
  "Want to learn more about Accessibility?".
- **The heuristic miscounts some words.** For example, it counts "changes" as
  one syllable and "evaluate" as three. Each miscount moves a grade a little;
  the bands leave room for that.
- **The facts page sentence.** With the same formula, the 48-word sentence
  that `facts-reading-level` keeps measures grade 30.9. It is not shown on the
  reading-levels page.
- **AAA scan.** The page has no axe-core findings with the A and AA tags. With
  the AAA tags it has `color-contrast-enhanced`, from the GOV.UK link colour,
  like every other page. That is recorded in `tests/baseline/axe-aaa.json`.

## Limitations

- The passages were written by the project, not by plain language
  specialists, and have not been tested with readers.
- A formula score is an estimate of difficulty, not a measure of it.
- The syllable heuristic is simple and English-only.

## Related documents

- [EASTER-EGGS.md](EASTER-EGGS.md), for `facts-reading-level`
- [ACCESSIBILITY-TESTING-BOUNDARIES.md](ACCESSIBILITY-TESTING-BOUNDARIES.md)
