/**
 * Preserves the technology-attribution fixture suite described in
 * docs/TECHNOLOGY-ATTRIBUTION.md.
 *
 * These tests compare computed accessible names, descriptions and real focus
 * behaviour. They do not claim a screen-reader observation: every
 * assistive-technology procedure remains not-run until a person records it.
 */
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

import { test, expect } from '@playwright/test'

import { classificationForRoute } from '../scripts/lib/site.mjs'
import { AXE_PATH } from './support/axe.js'
import { WCAG_TAGS } from './support/axe-tags.js'

const ROOT = path.resolve(import.meta.dirname, '..')
const readJson = (relative) => JSON.parse(fs.readFileSync(path.join(ROOT, relative), 'utf8'))

const ATTRIBUTION = readJson('data/attribution/fixtures.json')
const DEFECTS = readJson('data/known-defects.json')
const CONTROLS = readJson('data/known-controls.json')
const PAGE_CLASSIFICATIONS = readJson('data/site/page-classifications.json')
const LOCK = readJson('package-lock.json')
const BY_ID = Object.fromEntries(ATTRIBUTION.fixtures.map((fixture) => [fixture.id, fixture]))

const FIELD_ROUTES = ['reed-bed', 'boardwalk', 'quarry', 'orchard', 'pond-dipping', 'hedgerow', 'woodland']
const FIELD_ROUTE_PATHS = Object.fromEntries(
  FIELD_ROUTES.map((name) => [name, `lab/attribution/field-notes/${name}/`])
)
const FOCUS_ROUTE_PATHS = {
  dawn: 'lab/attribution/observation-notes/dawn/',
  dusk: 'lab/attribution/observation-notes/dusk/',
  overcast: 'lab/attribution/observation-notes/overcast/',
  sunny: 'lab/attribution/observation-notes/sunny/'
}

const FIRST_HINT = 'Use the common name for the bird you saw.'

async function ready (page, route) {
  await page.goto(route)
  await expect(page.locator('html')).toHaveAttribute('data-test-ready', 'true')
}

async function expectSharedFieldSymptom (root) {
  const species = root.locator('input[name="species"]')
  const location = root.locator('input[name="location"]')

  await expect(species).toHaveAccessibleName('Species Location')
  await expect(location).toHaveAccessibleName('')
  await expect(species).toHaveAccessibleDescription(FIRST_HINT)
  await expect(location).toHaveAccessibleDescription(FIRST_HINT)
}

async function wcagViolations (page) {
  await page.addScriptTag({ path: AXE_PATH })
  return page.evaluate(async (tags) => {
    const result = await window.axe.run(document, {
      runOnly: { type: 'tag', values: tags }
    })
    return result.violations.map((violation) => violation.id)
  }, WCAG_TAGS)
}

test.describe('technology attribution metadata', () => {
  test('publishes answer-key source metadata and a separate blind input list', async ({ request }) => {
    const answerResponse = await request.get('manifests/attribution.json')
    const blindResponse = await request.get('manifests/attribution-blind.json')
    expect(answerResponse.status()).toBe(200)
    expect(blindResponse.status()).toBe(200)

    const answer = await answerResponse.json()
    const blind = await blindResponse.json()

    expect(answer.schemaVersion).toBe('technology-attribution-published/1')
    expect(answer.counts.fixtures).toBe(ATTRIBUTION.fixtures.length)
    expect(blind.schemaVersion).toBe('technology-attribution-blind-input/1')
    expect(blind.counts.inputs).toBe(ATTRIBUTION.fixtures.length)
    expect(new Set(blind.inputs.map((input) => input.route)).size).toBe(ATTRIBUTION.fixtures.length)
    expect(new Set(blind.inputs.map((input) => input.route))).toEqual(
      new Set(ATTRIBUTION.fixtures.map((fixture) => fixture.url))
    )

    for (const input of blind.inputs) {
      expect(Object.keys(input).sort()).toEqual(['id', 'reset', 'route', 'taskSteps', 'title', 'url'])
      expect(input.reset).toBeTruthy()
      expect(input.taskSteps.length).toBeGreaterThan(0)
      expect(JSON.stringify(input)).not.toMatch(/attribution-field-notes|shared-component|corrected-component|react|vue|web-components|defectRefs/i)
    }

    for (const fixture of answer.fixtures) {
      expect(fixture.source.files.length).toBeGreaterThan(0)
      for (const file of fixture.source.files) {
        const buffer = fs.readFileSync(path.join(ROOT, file.path))
        expect(crypto.createHash('sha256').update(buffer).digest('hex'), file.path).toBe(file.sha256)
      }
    }
  })

  test('keeps source identity consistent for shared, corrected and independent variants', async ({ request }) => {
    const answer = await (await request.get('manifests/attribution.json')).json()
    const byId = Object.fromEntries(answer.fixtures.map((fixture) => [fixture.id, fixture]))
    const componentHashes = (id) => byId[id].source.files
      .filter((file) => file.roles.includes('component'))
      .map((file) => file.sha256)
      .sort()

    expect(componentHashes('attribution-field-notes-reed-bed'))
      .toEqual(componentHashes('attribution-field-notes-boardwalk'))
    expect(componentHashes('attribution-field-notes-reed-bed'))
      .toEqual(componentHashes('attribution-field-notes-visitor-centre'))
    expect(byId['attribution-field-notes-reed-bed'].source.revision)
      .toBe(byId['attribution-field-notes-boardwalk'].source.revision)

    expect(componentHashes('attribution-field-notes-reed-bed'))
      .not.toEqual(componentHashes('attribution-field-notes-quarry'))
    expect(componentHashes('attribution-field-notes-reed-bed'))
      .not.toEqual(componentHashes('attribution-field-notes-orchard'))
    expect(componentHashes('attribution-field-notes-reed-bed'))
      .not.toEqual(componentHashes('attribution-field-notes-hedgerow'))

    expect(componentHashes('attribution-observation-notes-dawn'))
      .toEqual(componentHashes('attribution-observation-notes-dusk'))
    expect(componentHashes('attribution-observation-notes-dawn'))
      .not.toEqual(componentHashes('attribution-observation-notes-overcast'))

    const sharedFieldGroup = answer.sourceGroups.find((group) => group.id === 'record-field-shared')
    expect(sharedFieldGroup.fixtureIds.sort()).toEqual([
      'attribution-field-notes-boardwalk',
      'attribution-field-notes-reed-bed',
      'attribution-field-notes-visitor-centre'
    ])

    const fieldComparison = answer.comparisons.find((comparison) => comparison.id === 'record-field-label-attribution')
    expect(fieldComparison.sharedSourceGroup).toBe('record-field-shared')
    expect(fieldComparison.correctedGroup).toBe('record-field-fixed')
    expect(fieldComparison.sameSymptomGroups).toEqual(
      expect.arrayContaining(['record-field-static', 'field-note-vue', 'field-note-shadow'])
    )
    expect(fieldComparison.unrelatedDefectGroup).toBe('local-note-static')
  })

  test('resolves expected references, versions and page classifications', async ({ request }) => {
    const answer = await (await request.get('manifests/attribution.json')).json()
    const defectIds = new Set(DEFECTS.defects.map((defect) => defect.id))
    const controlIds = new Set(CONTROLS.controls.map((control) => control.id))

    for (const fixture of answer.fixtures) {
      for (const id of fixture.expected.defectRefs) expect(defectIds.has(id), id).toBe(true)
      for (const id of fixture.expected.controlRefs) expect(controlIds.has(id), id).toBe(true)
      expect(classificationForRoute(PAGE_CLASSIFICATIONS, fixture.route), fixture.route).toBeTruthy()
    }

    expect(classificationForRoute(PAGE_CLASSIFICATIONS, 'lab/attribution/')).toBe('mixed-environment')
    expect(classificationForRoute(PAGE_CLASSIFICATIONS, 'lab/attribution/field-notes/visitor-centre/frame.html'))
      .toBe('isolated-fixture')

    for (const packageName of ['react', 'react-dom', 'vue']) {
      expect(answer.packageVersions.packages[packageName])
        .toBe(LOCK.packages[`node_modules/${packageName}`].version)
    }
    expect(answer.packageVersions.packages.vite).toBe(LOCK.packages['node_modules/vite'].version)

    const source = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/attribution/fixtures.json'), 'utf8'))
    expect(source.fixtures.every((fixture) => fixture.expected && fixture.source && fixture.technology)).toBe(true)
  })

  test('accepts the blind inputs as a separate handoff without source labels', async ({ request }) => {
    const blind = await (await request.get('manifests/attribution-blind.json')).json()
    const text = JSON.stringify(blind)

    expect(text).not.toContain('shared-component')
    expect(text).not.toContain('corrected-component')
    expect(text).not.toContain('record-field-shared')
    expect(text).not.toContain('observed')
    expect(blind.permittedContext.join(' ')).toContain('Do not read the answer key')
    expect(blind.defaults.reset).toContain('Reload')
  })
})

test.describe('field-note form attribution', () => {
  test('the shared record-field component names only the first instance', async ({ page }) => {
    for (const route of [FIELD_ROUTE_PATHS['reed-bed'], FIELD_ROUTE_PATHS['boardwalk']]) {
      await ready(page, route)
      await expectSharedFieldSymptom(page)
    }

    await page.goto('lab/attribution/field-notes/visitor-centre/')
    const frame = page.frameLocator('iframe')
    await expect(frame.locator('html')).toHaveAttribute('data-test-ready', 'true')
    await expectSharedFieldSymptom(frame)
  })

  test('the static record-field look-alike names only the first instance', async ({ page }) => {
    await page.goto(FIELD_ROUTE_PATHS.orchard)
    await expectSharedFieldSymptom(page)
  })

  test('the Vue record-field component names only the first instance', async ({ page }) => {
    await ready(page, FIELD_ROUTE_PATHS.hedgerow)
    await expectSharedFieldSymptom(page)
  })

  test('the shadow-root record field names only the first instance', async ({ page }) => {
    await ready(page, FIELD_ROUTE_PATHS.woodland)
    await expectSharedFieldSymptom(page)
  })

  test('the visible note label is not associated on pond dipping', async ({ page }) => {
    await ready(page, FIELD_ROUTE_PATHS['pond-dipping'])

    await expect(page.locator('#local-note-label')).toHaveText('Add a note')
    await expect(page.locator('#local-note')).toHaveAccessibleName('')
    await expect(page.locator('#local-note')).toHaveAccessibleDescription('')
  })

  test('the React search field is named correctly on pond dipping', async ({ page }) => {
    await ready(page, FIELD_ROUTE_PATHS['pond-dipping'])

    const search = page.locator('#app input[type="search"]')
    await expect(search).toHaveAccessibleName('Search existing notes')
    await expect(search).toHaveAccessibleDescription('Search by species or pond.')
  })

  test('the corrected record field names and describes every instance', async ({ page }) => {
    await ready(page, FIELD_ROUTE_PATHS.quarry)

    await expect(page.locator('input[name="species"]')).toHaveAccessibleName('Species')
    await expect(page.locator('input[name="species"]'))
      .toHaveAccessibleDescription('Use the common name for the bird you saw.')
    await expect(page.locator('input[name="location"]')).toHaveAccessibleName('Location')
    await expect(page.locator('input[name="location"]'))
      .toHaveAccessibleDescription('Name the part of the quarry where it was seen.')
  })
})

test.describe('observation-list focus attribution', () => {
  test('the shared observation list drops focus when a note changes', async ({ page }) => {
    for (const route of [FOCUS_ROUTE_PATHS.dawn, FOCUS_ROUTE_PATHS.dusk]) {
      await ready(page, route)
      const note = page.locator('#note-heron')
      await note.focus()
      await page.keyboard.type('!')
      await expect(note).toHaveValue('Standing on the north bank.!')
      expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true)

      await page.reload()
      await expect(page.locator('html')).toHaveAttribute('data-test-ready', 'true')
      await page.locator('#remove-mallard').focus()
      await page.locator('#remove-mallard').click()
      await expect(page.locator('.observation-row')).toHaveCount(2)
      expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true)
    }
  })

  test('the Vue observation list drops focus when a note changes', async ({ page }) => {
    await ready(page, FOCUS_ROUTE_PATHS.sunny)
    const note = page.locator('#note-heron')
    await note.focus()
    await page.keyboard.type('!')
    await expect(note).toHaveValue('Standing on the north bank.!')
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true)

    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-test-ready', 'true')
    await page.locator('#remove-mallard').focus()
    await page.locator('#remove-mallard').click()
    await expect(page.locator('.observation-row')).toHaveCount(2)
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true)
  })

  test('the corrected observation list keeps focus while typing and after removing', async ({ page }) => {
    await ready(page, FOCUS_ROUTE_PATHS.overcast)
    const note = page.locator('#note-heron')
    await note.focus()
    await page.keyboard.type('!')
    await expect(note).toHaveValue('Standing on the north bank.!')
    await expect(note).toBeFocused()

    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-test-ready', 'true')
    await page.locator('#remove-mallard').focus()
    await page.locator('#remove-mallard').click()
    await expect(page.locator('#remove-coot')).toBeFocused()
    await expect(page.locator('.observation-row')).toHaveCount(2)

    await page.locator('#remove-coot').click()
    await expect(page.locator('#remove-heron')).toBeFocused()
    await page.locator('#remove-heron').click()
    await expect(page.locator('#observation-heading')).toBeFocused()
    await expect(page.locator('.observation-row')).toHaveCount(0)
  })

  test('keeps the reused focus-removal comparison unchanged', async ({ page }) => {
    await page.goto('lab/subtle/focus-removal/')
    await page.locator('#remove-a-2').focus()
    await page.locator('#remove-a-2').click()
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true)

    await page.locator('#remove-b-2').focus()
    await page.locator('#remove-b-2').click()
    await expect(page.locator('#remove-b-3')).toBeFocused()
  })
})

test.describe('attribution fixtures do not leak the answer key', () => {
  test('all new fixture pages use realistic names and no answer metadata', async ({ page }) => {
    for (const fixture of ATTRIBUTION.fixtures) {
      if (!fixture.id.startsWith('attribution-') || fixture.id === 'attribution-reused-focus-removal') continue
      await page.goto(fixture.url)

      const text = (await page.locator('main').innerText()).toLowerCase()
      expect(text, fixture.id).not.toContain('defect')
      expect(text, fixture.id).not.toContain('expected outcome')
      expect(text, fixture.id).not.toContain('fails wcag')

      const attributes = await page.locator('main *').evaluateAll((elements) =>
        elements.flatMap((element) => [...element.attributes].map((attribute) => `${attribute.name}=${attribute.value}`))
      )
      expect(attributes.some((attribute) => /data-defect|broken/i.test(attribute)), fixture.id).toBe(false)
    }
  })

  test('keeps the attribution index and corrected pages free of WCAG 2.2 AA automated findings', async ({ page }) => {
    for (const route of [
      'lab/attribution/',
      FIELD_ROUTE_PATHS.quarry,
      FOCUS_ROUTE_PATHS.overcast
    ]) {
      await page.goto(route)
      expect(await wcagViolations(page), route).toEqual([])
    }
  })
})
