/**
 * Guards the accessibility problems that the exercise teaches.
 *
 * These assertions are deliberately the inverse of an accessibility test
 * suite: they fail if someone fixes the defects. Where a defect is visual or
 * behavioural (focus order, contrast, justification, animation) the test
 * measures the rendered result rather than only reading an attribute.
 */
import fs from 'node:fs'
import path from 'node:path'

import { test, expect } from '@playwright/test'

import { BASE_PATH, contrastRatio, focusOrder } from './support/exercise.js'
import { WCAG_AAA_TAGS, WCAG_AND_BEST_PRACTICE_TAGS } from './support/axe-tags.js'

const ROOT = path.resolve(import.meta.dirname, '..')

const AXE_PATH = path.join(ROOT, 'node_modules/axe-core/axe.min.js')
const AXE_BASELINE = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'tests/baseline/axe.json'), 'utf8')
)

// AAA findings are recorded apart from the AA baseline. See "AAA scans" in
// docs/ACCESSIBILITY-TESTING-BOUNDARIES.md.
const AXE_AAA_BASELINE = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'tests/baseline/axe-aaa.json'), 'utf8')
)

const AXE_TAGS = WCAG_AND_BEST_PRACTICE_TAGS

const PAGES = {
  index: '',
  'steps-start': 'steps/start/',
  'steps-geese-liked': 'steps/geese-liked/',
  'steps-goose-type': 'steps/goose-type/',
  'steps-date-saw-goose': 'steps/date-saw-goose/',
  'steps-check-your-answers': 'steps/check-your-answers/',
  'steps-end': 'steps/end/',
  'steps-goose-facts': 'steps/goose-facts/',
  'steps-fan-club': 'steps/fan-club/',
  'steps-goose-video': 'steps/goose-video/',
  'steps-goose-pond': 'steps/goose-pond/',
  'steps-sign-in': 'steps/sign-in/',
  'steps-goose-walk': 'steps/goose-walk/',
  'steps-worksheet': 'steps/worksheet/',
  'steps-answers': 'steps/answers/',
  'reading-levels': 'reading-levels/'
}

async function runAxe (page, tags = AXE_TAGS) {
  await page.addScriptTag({ path: AXE_PATH })

  return page.evaluate(async (tags) => {
    const result = await window.axe.run(document, {
      runOnly: { type: 'tag', values: tags }
    })

    return result.violations.map((violation) => violation.id).sort()
  }, tags)
}

test.describe('start page defects', () => {
  test('keeps two first-level headings', async ({ page }) => {
    await page.goto(PAGES['steps-start'])

    await expect(page.locator('h1')).toHaveCount(2)
    await expect(page.locator('h1').nth(1)).toHaveText('Information about Geese')
  })

  test('keeps the related links in a different visual order to the DOM', async ({ page }) => {
    await page.goto(PAGES['steps-start'])

    const links = page.locator('.custom-list > li')

    const domOrder = await links.evaluateAll((items) =>
      items.map((item) => item.querySelector('a').textContent.trim())
    )

    const visualOrder = await links.evaluateAll((items) =>
      items
        .map((item) => ({
          text: item.querySelector('a').textContent.trim(),
          order: Number(getComputedStyle(item).order)
        }))
        .sort((first, second) => first.order - second.order)
        .map((entry) => entry.text)
    )

    expect(domOrder).toEqual([
      'Read about geese on Wikipedia',
      'More',
      'Visit the RSPB website'
    ])

    expect(visualOrder).toEqual([
      'Read about geese on Wikipedia',
      'Visit the RSPB website',
      'More'
    ])

    expect(visualOrder).not.toEqual(domOrder)
  })

  test('keeps an external link that opens a new tab without warning', async ({ page }) => {
    await page.goto(PAGES['steps-start'])

    const link = page.locator('a[target="_blank"]')

    await expect(link).toHaveCount(1)
    await expect(link).toHaveAttribute('href', 'https://www.rspb.org.uk/')
    await expect(link).toHaveAccessibleName('Visit the RSPB website')
    expect(await link.getAttribute('aria-describedby')).toBeNull()
  })

  test('keeps the ambiguous "More" link text', async ({ page }) => {
    await page.goto(PAGES['steps-start'])

    const link = page.getByRole('link', { name: 'More', exact: true })
    await expect(link).toHaveAttribute('href', 'https://www.wildlondon.org.uk/')
  })

  test('keeps the invisible focus indicator on the related links', async ({ page }) => {
    await page.goto(PAGES['steps-start'])

    const link = page.locator('a.link').first()
    await link.focus()

    const style = await link.evaluate((element) => {
      const computed = getComputedStyle(element)
      return {
        outlineStyle: computed.outlineStyle,
        outlineWidth: computed.outlineWidth,
        backgroundColor: computed.backgroundColor,
        boxShadow: computed.boxShadow
      }
    })

    expect(style.outlineStyle).toBe('none')
    expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)')
    expect(style.boxShadow).toBe('none')
  })

  test('keeps keyboard order following the DOM, not the visual order', async ({ page, browserName }) => {
    await page.goto(PAGES['steps-start'])

    const order = (await focusOrder(page, 40, browserName))
      .filter((stop) => !stop.inSharedNavigation)
      .map((stop) => stop.text)
      .slice(0, 7)

    expect(order).toEqual([
      'Skip to main content',
      'Home',
      'Environment and Countryside',
      'Wildlife and Biodiversity',
      'Start now',
      'Read about geese on Wikipedia',
      'More'
    ])
  })
})

test.describe('do you like geese? defects', () => {
  test('keeps the empty page title', async ({ page }) => {
    await page.goto(PAGES['steps-geese-liked'])
    expect(await page.title()).toBe('')
  })

  test('keeps the empty radio group legend', async ({ page }) => {
    await page.goto(PAGES['steps-geese-liked'])

    // GOV.UK Frontend 3 omits the legend entirely when no legend text is
    // supplied, so the radio group has no accessible name at all.
    const fieldset = page.locator('fieldset')
    await expect(fieldset).toHaveCount(1)
    await expect(fieldset.locator('legend')).toHaveCount(0)

    // The question is outside the fieldset, so it is not the group's label.
    const headingInFieldset = page.locator('fieldset h1')
    await expect(headingInFieldset).toHaveCount(0)
  })

  test('keeps the Continue button out of sequential keyboard focus', async ({ page, browserName }) => {
    await page.goto(PAGES['steps-geese-liked'])

    const button = page.locator('button.govuk-button')
    await expect(button).toHaveAttribute('tabindex', '-1')

    const stops = await focusOrder(page, 40, browserName)
    expect(stops.some((stop) => stop.text === 'Continue')).toBe(false)
  })

  test('keeps the low-contrast hint text', async ({ page }) => {
    await page.goto(PAGES['steps-geese-liked'])

    const hint = page.locator('.goose-liked-hint')
    const colour = await hint.evaluate((element) => getComputedStyle(element).color)

    expect(colour).toBe('rgb(157, 157, 161)')

    const ratio = await contrastRatio(page, colour, 'rgb(255, 255, 255)')
    expect(ratio).toBeLessThan(4.5)
  })
})

test.describe('goose type defects', () => {
  test('keeps the "Boop" page title', async ({ page }) => {
    await page.goto(PAGES['steps-goose-type'])
    expect(await page.title()).toBe('Boop - Record a goose sighting')
  })

  test('keeps the focusable, visually hidden ghost goose', async ({ page, browserName }) => {
    await page.goto(PAGES['steps-goose-type'])

    const ghost = page.getByText('Ghost goose', { exact: true })
    await expect(ghost).toHaveAttribute('tabindex', '0')

    const box = await ghost.boundingBox()
    expect(box.width).toBeLessThanOrEqual(1)
    expect(box.height).toBeLessThanOrEqual(1)

    const stops = (await focusOrder(page, 40, browserName))
      .filter((stop) => !stop.inSharedNavigation)
      .map((stop) => stop.text)
    expect(stops[0]).toBe('Skip to main content')
    expect(stops[1]).toBe('Ghost goose')
  })

  test('keeps the placeholder as the only formatting instruction', async ({ page }) => {
    await page.goto(PAGES['steps-goose-type'])

    const input = page.locator('input[name="goose-type"]')
    await expect(input).toHaveAttribute('placeholder', 'Black spur-winged goose')

    const describedBy = await input.getAttribute('aria-describedby')
    expect(describedBy).toBeNull()
  })
})

test.describe('date page is intentionally clean', () => {
  test('keeps a single meaningful heading and properly labelled inputs', async ({ page }) => {
    await page.goto(PAGES['steps-date-saw-goose'])

    expect(await page.title()).toBe('When did you see the goose - Record a goose sighting')
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('h1')).toHaveText('When did you see the goose?')

    await expect(page.locator('label[for="date-saw-goose-day"]')).toHaveText(/Day/)
    await expect(page.locator('label[for="date-saw-goose-month"]')).toHaveText(/Month/)
    await expect(page.locator('label[for="date-saw-goose-year"]')).toHaveText(/Year/)

    await expect(page.locator('[tabindex]')).toHaveCount(0)
    await expect(page.locator('a[target="_blank"]')).toHaveCount(0)
    await expect(page.locator('.govuk-hint')).toHaveText('For example, 16 4 2017')
  })
})

test.describe('check your answers defects', () => {
  test('keeps the incorrect visually hidden Change-link text', async ({ page }) => {
    await page.goto(PAGES['steps-check-your-answers'])

    const hidden = page.locator('.govuk-visually-hidden')
    await expect(hidden.filter({ hasText: 'biscuits' })).toHaveCount(1)
    await expect(hidden.filter({ hasText: 'cake' })).toHaveCount(1)
  })

  test('keeps the incorrect heading hierarchy', async ({ page }) => {
    await page.goto(PAGES['steps-check-your-answers'])

    const levels = await page.locator('h1,h2,h3').evaluateAll((headings) =>
      headings.map((heading) => Number(heading.tagName.slice(1)))
    )

    expect(levels.slice(0, 2)).toEqual([1, 3])
  })

  test('keeps the summary list structure', async ({ page }) => {
    await page.goto(PAGES['steps-check-your-answers'])

    await expect(page.locator('.govuk-summary-list__row')).toHaveCount(3)
    await expect(page.locator('.govuk-summary-list__key')).toHaveCount(3)
  })
})

test.describe('confirmation page defects', () => {
  test('keeps the uppercase confirmation heading', async ({ page }) => {
    await page.goto(PAGES['steps-end'])

    const heading = page.locator('.govuk-panel__title')
    await expect(heading).toHaveText('GOOSE RECORDED')
  })

  test('keeps the justified text', async ({ page }) => {
    await page.goto(PAGES['steps-end'])

    const paragraph = page.locator('.justified-text')
    await expect(paragraph).toHaveCount(1)

    const alignment = await paragraph.evaluate((element) => getComputedStyle(element).textAlign)
    expect(alignment).toBe('justify')
  })

  test('keeps the start illustration with a file-name alternative', async ({ page }) => {
    await page.goto(PAGES['steps-start'])

    const image = page.locator('img[src*="goose-illustration.svg"]')
    await expect(image).toHaveCount(1)
    await expect(image).toHaveAttribute('alt', 'goose-illustration.svg')
  })

  test('keeps the animated GIF without alternative text', async ({ page }) => {
    await page.goto(PAGES['steps-end'])

    const image = page.locator('img[src*="goose-celebration.gif"]')
    await expect(image).toHaveCount(1)

    const hasAlt = await image.evaluate((element) => element.hasAttribute('alt'))
    expect(hasAlt).toBe(false)
  })

  test('keeps the animation uncontrollable', async ({ page }) => {
    await page.goto(PAGES['steps-end'])

    expect(await page.getByRole('button', { name: /pause|stop|hide/i }).count()).toBe(0)

    const image = page.locator('img[src*="goose-celebration.gif"]')
    await expect(image).toHaveAttribute('src', /goose-celebration\.gif$/)
    await expect(image).not.toHaveAttribute('controls', /.*/)
  })
})

test.describe('answer sheet integrity', () => {
  test('labels the original issues and Easter eggs separately with matching counts', async ({ page }) => {
    await page.goto(PAGES['steps-answers'])

    const inventory = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'docs/original-goose-issues.json'), 'utf8')
    )
    const registry = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'data/known-defects.json'), 'utf8')
    )
    const eggs = registry.defects.filter(
      (defect) => String(defect.introducedIn || '').startsWith('easter-eggs@')
    )

    const originalIds = await page.locator('#original-issues a[data-defect-id]').evaluateAll(
      (links) => links.map((link) => link.dataset.defectId)
    )
    const eggIds = await page.locator('#easter-eggs a[data-defect-id]').evaluateAll(
      (links) => links.map((link) => link.dataset.defectId)
    )

    expect(new Set(originalIds).size, 'original issue ids are not distinct').toBe(originalIds.length)
    expect(new Set(eggIds).size, 'Easter egg ids are not distinct').toBe(eggIds.length)
    expect([...originalIds].sort()).toEqual(inventory.issues.map((issue) => issue.id).sort())
    expect([...eggIds].sort()).toEqual(eggs.map((egg) => egg.id).sort())

    const originalCounts = await page.locator('[data-answer-count="original"]').allTextContents()
    const eggCounts = await page.locator('[data-answer-count="easter-egg"]').allTextContents()
    expect(originalCounts.length).toBeGreaterThan(0)
    expect(eggCounts.length).toBeGreaterThan(0)
    for (const count of originalCounts) expect(Number(count.trim())).toBe(new Set(originalIds).size)
    for (const count of eggCounts) expect(Number(count.trim())).toBe(new Set(eggIds).size)

    // The original section and the Easter eggs are separate populations, so
    // "in total" must not describe the original count.
    await expect(page.locator('main')).not.toContainText('issues in total')
  })

  test('keeps the worksheet available', async ({ page }) => {
    await page.goto(PAGES['steps-worksheet'])

    await expect(page.getByRole('heading', { level: 1 })).toContainText('Worksheet')
    await expect(page.getByText('Testing checklist')).toBeVisible()
  })
})

test.describe('axe baseline', () => {
  for (const [slug, route] of Object.entries(PAGES)) {
    test(`${slug} introduces no new automated findings`, async ({ page }) => {
      await page.goto(route)

      const found = await runAxe(page)
      const expected = AXE_BASELINE[slug] || []

      const unexpected = found.filter((rule) => !expected.includes(rule))

      expect(
        unexpected,
        `${slug} has new axe violations that are not part of the exercise: ${unexpected.join(', ')}`
      ).toEqual([])

      const fixed = expected.filter((rule) => !found.includes(rule))
      expect(
        fixed,
        `${slug} no longer reproduces these recorded findings: ${fixed.join(', ')}`
      ).toEqual([])
    })
  }
})

test.describe('axe AAA baseline', () => {
  // A ratchet, not a target of zero: the project aims for AA, with AAA where
  // practical. A new AAA finding fails, and so does a recorded one that
  // disappears, so that every change to this file is deliberate.
  for (const [slug, route] of Object.entries(PAGES)) {
    test(`${slug} introduces no new AAA findings`, async ({ page }) => {
      await page.goto(route)

      const found = await runAxe(page, WCAG_AAA_TAGS)
      const expected = AXE_AAA_BASELINE[slug]
      expect(expected, `${slug} has no entry in tests/baseline/axe-aaa.json`).toBeDefined()

      expect(found.filter((rule) => !expected.includes(rule)), `${slug} has new AAA findings`).toEqual([])
      expect(expected.filter((rule) => !found.includes(rule)), `${slug} no longer has these AAA findings`).toEqual([])
    })
  }
})

test.describe('base path', () => {
  test('all internal links stay within the published base path', async ({ page }) => {
    for (const route of Object.values(PAGES)) {
      await page.goto(route)

      const hrefs = await page.locator('a[href^="/"]').evaluateAll((links) =>
        links.map((link) => link.getAttribute('href'))
      )

      for (const href of hrefs) {
        expect(href.startsWith(BASE_PATH), `${route}: ${href}`).toBe(true)
      }
    }
  })
})
