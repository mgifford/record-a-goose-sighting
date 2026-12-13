/**
 * Guards the boundaries described in docs/ACCESSIBILITY-TESTING-BOUNDARIES.md.
 *
 * These tests do not try to prove that the benchmark is accessible. They prove
 * that the surrounding documentation and catalogue stay clean, that an
 * intentional target remains detectable, that a target-scoped exclusion does
 * not hide an unrelated failure, and that unverified findings are not promoted
 * to confirmed claims.
 */
import fs from 'node:fs'
import path from 'node:path'

import { test, expect } from '@playwright/test'
import { WCAG_TAGS } from './support/axe-tags.js'

const ROOT = path.resolve(import.meta.dirname, '..')
const AXE_SOURCE = fs.readFileSync(path.join(ROOT, 'node_modules/axe-core/axe.min.js'), 'utf8')
const REGISTRY = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/known-defects.json'), 'utf8'))

const AXE_TAGS = WCAG_TAGS

const SURROUNDING_PAGES = [
  '',
  'lab/',
  'lab/interpretation/',
  'controls/',
  'blind-spots/',
  'reading-levels/',
  'steps/answers/',
  'steps/worksheet/'
]

async function scan (page, { exclude = [] } = {}) {
  await page.addScriptTag({ content: AXE_SOURCE })

  return page.evaluate(async ({ tags, excluded }) => {
    const context = excluded.length > 0 ? { exclude: excluded } : document
    const options = {
      runOnly: { type: 'tag', values: tags }
    }

    const result = await window.axe.run(context, options)
    return result.violations.map((violation) => ({
      id: violation.id,
      targets: violation.nodes.map((node) => node.target.join(' '))
    }))
  }, { tags: AXE_TAGS, excluded: exclude })
}

test.describe('category B: surrounding documentation and catalogue', () => {
  for (const route of SURROUNDING_PAGES) {
    test(`${route || '(home)'} has no WCAG 2.2 AA automated violations`, async ({ page }) => {
      await page.goto(route)
      expect(await scan(page)).toEqual([])
    })
  }
})

test.describe('category A: intentional targets and comparison controls', () => {
  test('the catalogue still reports a new surrounding-UI defect', async ({ page }) => {
    await page.goto('lab/catalogue/')
    expect(await scan(page)).toEqual([])

    await page.evaluate(() => {
      const image = document.createElement('img')
      image.id = 'catalogue-probe'
      image.src = '/record-a-goose-sighting/public/images/favicon.ico'
      image.width = 16
      image.height = 16
      document.querySelector('main').append(image)
    })

    expect(await scan(page)).toEqual([
      { id: 'image-alt', targets: ['#catalogue-probe'] }
    ])
  })

  test('the defective target stays detectable and the control stays clean', async ({ page }) => {
    await page.goto('lab/subtle/names/')

    await expect(page.locator('#delete-a')).toHaveAccessibleName('Save observation')
    await expect(page.locator('#delete-b')).toHaveAccessibleName('Delete observation')

    const violations = await scan(page)
    expect(violations).toEqual([
      { id: 'label-content-name-mismatch', targets: ['#delete-a'] }
    ])
  })

  test('a target-scoped exclusion does not hide a new surrounding-UI failure', async ({ page }) => {
    await page.goto('lab/subtle/names/')

    // The surrounding interface is clean when the declared target is excluded.
    expect(await scan(page, { exclude: [['#delete-a']] })).toEqual([])

    // Introduce a new, undeclared barrier in the surrounding region.
    await page.evaluate(() => {
      const image = document.createElement('img')
      image.id = 'boundary-probe'
      image.src = '/record-a-goose-sighting/public/images/favicon.ico'
      image.width = 16
      image.height = 16
      document.querySelector('main').append(image)
    })

    // The same target-scoped exclusion must still report the new failure.
    const violations = await scan(page, { exclude: [['#delete-a']] })
    expect(violations).toEqual([
      { id: 'image-alt', targets: ['#boundary-probe'] }
    ])
  })
})

test.describe('category C: unverified findings stay unverified', () => {
  test('confirmed WCAG mappings have an independent review', () => {
    const confirmed = REGISTRY.defects.filter((defect) =>
      defect.wcag.some((mapping) => mapping.status === 'confirmed')
    )

    for (const defect of confirmed) {
      expect(
        defect.reviewStatus.dimensions.independentReview,
        `${defect.id} claims a confirmed mapping without an independent review`
      ).toBe('reviewed')
    }
  })

  test('verified assistive-technology results have the matching review dimension', () => {
    const verified = REGISTRY.defects.filter((defect) =>
      defect.assistiveTechnologyTests.some((procedure) => procedure.status === 'verified')
    )

    for (const defect of verified) {
      expect(
        defect.reviewStatus.dimensions.assistiveTechnology,
        `${defect.id} claims a verified AT result without the AT review dimension`
      ).toBe('verified')
    }
  })

  test('exploratory findings are not promoted to confirmed WCAG failures', () => {
    const exploratory = REGISTRY.defects.filter((defect) => defect.classification === 'exploratory')
    expect(exploratory.length).toBeGreaterThan(0)

    for (const defect of exploratory) {
      expect(
        defect.wcag.some((mapping) => mapping.status === 'confirmed'),
        `${defect.id} is exploratory but claims a confirmed WCAG mapping`
      ).toBe(false)
    }
  })
})

test.describe('detection engine pinning', () => {
  test('the installed axe-core version matches the pinned dependency', () => {
    const project = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))
    const installed = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'node_modules/axe-core/package.json'), 'utf8')
    ).version

    expect(project.devDependencies['axe-core']).toBe(installed)
    expect(installed).toMatch(/^4\./)
  })
})
