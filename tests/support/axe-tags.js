/**
 * The axe-core tags the Playwright specs run.
 *
 * WCAG_TAGS covers WCAG 2.0, 2.1 and 2.2 at Levels A and AA. axe-core 4.14.1
 * has no rule tagged wcag22a and only one, target-size, tagged wcag22aa.
 * axe-core accepts a tag that no rule uses, so wcag22a is listed for later
 * releases. See "Follow-up: mapping review, official film and WCAG 2.2 scan"
 * in docs/EASTER-EGGS.md.
 *
 * tests/tools/capture.mjs keeps its own list on purpose: it reproduces how the
 * original baseline was captured (see baseline/README.md).
 */
export const WCAG_TAGS = Object.freeze(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])

export const WCAG_AND_BEST_PRACTICE_TAGS = Object.freeze([...WCAG_TAGS, 'best-practice'])

/**
 * The AAA tags. axe-core 4.14.1 has three AAA rules, all tagged wcag2aaa:
 * color-contrast-enhanced, identical-links-same-purpose and
 * meta-refresh-no-exceptions. No rule is tagged wcag21aaa or wcag22aaa; they
 * are listed for later releases. AAA results are kept apart from the AA
 * baseline: see "AAA scans" in docs/ACCESSIBILITY-TESTING-BOUNDARIES.md.
 */
export const WCAG_AAA_TAGS = Object.freeze(['wcag2aaa', 'wcag21aaa', 'wcag22aaa'])
