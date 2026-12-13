/**
 * The reading-levels page: one message at seven reading levels.
 * See docs/READING-LEVELS.md.
 */
import fs from 'node:fs'
import path from 'node:path'

import { test, expect } from '@playwright/test'

import { countSyllables, measure } from '../scripts/lib/readability.mjs'

const ROOT = path.resolve(import.meta.dirname, '..')
const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/reading-levels.json'), 'utf8'))

// Technical words in the higher levels that the glossary must explain.
const JARGON = [
  'aggregated',
  'autumnal',
  'detection probability',
  'directional change',
  'erroneous',
  'heterogeneity',
  'hierarchical model',
  'inference',
  'localities',
  'longitudinally',
  'observer effort',
  'opportunistically collected',
  'phenology',
  'spatial coverage',
  'spurious',
  'temporal',
  'temporal autocorrelation',
  'vernal'
]

test.describe('reading-level measures', () => {
  test('counts syllables with the documented heuristic', () => {
    expect(countSyllables('goose')).toBe(1)
    expect(countSyllables('dates')).toBe(1)
    expect(countSyllables('migration')).toBe(3)
    expect(countSyllables('phenology')).toBe(4)
    expect(countSyllables('longitudinal')).toBe(5)
  })

  test('applies the Flesch–Kincaid grade formula', () => {
    // 2 sentences, 8 words, 11 syllables: 0.39 × 4 + 11.8 × 1.375 − 15.59 = 2.2
    const result = measure('The goose flew over the water. Geese migrate.')
    expect(result).toMatchObject({ sentences: 2, words: 8, syllables: 11 })
    expect(result.grade).toBe(Math.round((0.39 * 4 + 11.8 * (11 / 8) - 15.59) * 10) / 10)
  })

  test('keeps every passage within its band, from grade 6 to post-doctoral', () => {
    expect(DATA.levels.map((level) => level.label)).toEqual([
      'Grade 6', 'Grade 8', 'Grade 10', 'Grade 12', 'Undergraduate', 'Graduate', 'Post-doctoral'
    ])

    let previous = -Infinity
    for (const level of DATA.levels) {
      const { grade } = measure(level.passage)
      expect(grade, level.id).toBeGreaterThanOrEqual(level.band.min)
      if (level.band.below !== null) expect(grade, level.id).toBeLessThan(level.band.below)
      expect(grade, `${level.id} is harder than the level before it`).toBeGreaterThan(previous)
      previous = grade
    }
  })

  test('offers versions within lower secondary education, as 3.1.5 asks', () => {
    const simpler = DATA.levels.filter((level) => measure(level.passage).grade < 9)
    expect(simpler.map((level) => level.id)).toEqual(['grade-6', 'grade-8'])
  })

  test('explains every technical word in the glossary, and only words that are used', () => {
    const terms = DATA.glossary.map((entry) => entry.term)
    const passages = DATA.levels.map((level) => level.passage.toLowerCase()).join(' ')

    for (const word of JARGON) expect(terms, word).toContain(word)
    for (const term of terms) expect(passages, term).toContain(term.slice(0, -1))
  })
})

test.describe('reading-levels page', () => {
  test('shows each passage with the grade measured at build time', async ({ page }) => {
    await page.goto('reading-levels/')
    await expect(page.locator('h1')).toHaveText('One message at seven reading levels')

    const sections = page.locator('section.app-reading-level')
    await expect(sections).toHaveCount(DATA.levels.length)

    for (const [index, level] of DATA.levels.entries()) {
      const section = sections.nth(index)
      await expect(section.locator('h2')).toHaveText(level.label)
      await expect(section.locator('.app-reading-level__passage')).toHaveText(level.passage)
      await expect(section.locator('[data-measure="grade"]')).toHaveText(measure(level.passage).grade.toFixed(1))
      await expect(page.locator(`a[href="#level-${level.id}"]`)).toHaveCount(1)
    }

    await expect(page.locator('#reading-points li')).toHaveCount(4)
    await expect(page.locator('#reading-glossary dt')).toHaveCount(DATA.glossary.length)
    await expect(page.locator('#formula-limits + ul')).toContainText('not been tested with readers')
  })

  test('is linked from the worksheet and the answers, and not from the facts page', async ({ page }) => {
    for (const route of ['steps/worksheet/', 'steps/answers/']) {
      await page.goto(route)
      await expect(page.locator('a[href$="/reading-levels/"]'), route).toHaveCount(1)
    }

    await page.goto('steps/goose-facts/')
    await expect(page.locator('a[href$="/reading-levels/"]')).toHaveCount(0)
  })

  test('fits 320 pixels without scrolling sideways', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto('reading-levels/')
    const { scroll, client } = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth
    }))
    expect(scroll).toBeLessThanOrEqual(client + 1)
  })
})
