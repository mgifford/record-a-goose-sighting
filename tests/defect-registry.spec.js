/**
 * Guards the defect registry contract.
 *
 * These are data-integrity tests, not accessibility tests. They prove that the
 * committed registry is generated from its sources, that it validates against
 * the versioned schema, that broken references fail validation, and that the
 * published catalogue and manifest are served unchanged.
 */
import fs from 'node:fs'
import path from 'node:path'

import { test, expect } from '@playwright/test'

import { buildCoverage } from '../scripts/lib/defects/coverage.mjs'
import {
  COVERAGE_MARKDOWN_PATH,
  COVERAGE_PATH,
  FIXTURE_MANIFEST,
  MARKDOWN_PATH,
  REGISTRY_PATH,
  SCHEMA_PATH,
  buildRegistry,
  readJson
} from '../scripts/lib/defects/registry.mjs'
import { renderAll } from '../scripts/lib/defects/render.mjs'
import { validateRegistry } from '../scripts/lib/defects/validate.mjs'
import { validateAgainstSchema } from '../scripts/lib/json-schema.mjs'

const ROOT = path.resolve(import.meta.dirname, '..')
const committed = readJson(ROOT, REGISTRY_PATH)
const manifest = readJson(ROOT, FIXTURE_MANIFEST)

function clone (value) {
  return structuredClone(value)
}

test.describe('generated registry', () => {
  test('is byte-identical to a fresh generation', () => {
    const { registry, errors } = buildRegistry(ROOT)
    expect(errors).toEqual([])
    expect(validateRegistry(registry, ROOT)).toEqual([])

    const coverage = buildCoverage(registry, manifest)
    const rendered = renderAll(registry, coverage)

    for (const [relativePath, content] of rendered) {
      const current = fs.readFileSync(path.join(ROOT, relativePath), 'utf8')
      expect(current, `${relativePath} is out of sync; run npm run defects:generate`).toBe(content)
    }
  })

  test('is valid against the versioned schema', () => {
    const schema = readJson(ROOT, SCHEMA_PATH)
    expect(validateAgainstSchema(schema, committed)).toEqual([])
  })

  test('has consistent counts and unique identifiers', () => {
    expect(committed.counts.defects).toBe(committed.defects.length)

    const ids = new Set()
    const aliases = new Set()
    for (const defect of committed.defects) {
      expect(ids.has(defect.id), defect.id).toBe(false)
      ids.add(defect.id)

      for (const alias of defect.aliases) {
        expect(aliases.has(alias), alias).toBe(false)
        aliases.add(alias)
      }
    }

    expect(Object.values(committed.counts.byService).reduce((total, value) => total + value, 0)).toBe(committed.defects.length)
  })

  test('represents every failed ACT fixture and every preserved Goose issue', () => {
    const ids = new Set(committed.defects.map((defect) => defect.id))

    for (const entry of manifest.cases) {
      if (entry.expected === 'failed' || entry.execution === 'unsupported') {
        expect(ids.has(entry.id), entry.id).toBe(true)
      }
    }

    const inventory = readJson(ROOT, 'docs/original-goose-issues.json')
    for (const issue of inventory.issues) {
      expect(ids.has(issue.id), issue.id).toBe(true)
    }
  })

  test('keeps comparison controls resolvable', () => {
    const ids = new Set(committed.defects.map((defect) => defect.id))
    const fixtureIds = new Set(manifest.cases.map((entry) => entry.id))
    const linked = committed.defects.filter((defect) => defect.controlFixtureId)

    expect(linked.length).toBeGreaterThan(0)
    for (const defect of linked) {
      expect(ids.has(defect.controlFixtureId) || fixtureIds.has(defect.controlFixtureId), defect.id).toBe(true)
    }
  })

  test('does not claim confirmations that no review supports', () => {
    for (const defect of committed.defects) {
      if (defect.reviewStatus.dimensions.independentReview !== 'reviewed') {
        expect(defect.wcag.some((mapping) => mapping.status === 'confirmed'), defect.id).toBe(false)
      }
      if (defect.reviewStatus.dimensions.assistiveTechnology !== 'verified') {
        expect(defect.assistiveTechnologyTests.every((procedure) => procedure.status !== 'verified'), defect.id).toBe(true)
      }
    }
  })
})

test.describe('registry validation rejects broken data', () => {
  const schema = readJson(ROOT, SCHEMA_PATH)

  test('rejects a missing required field', () => {
    const broken = clone(committed)
    delete broken.defects[0].title
    expect(validateAgainstSchema(schema, broken)).toContainEqual(
      expect.stringContaining('missing required property "title"')
    )
  })

  test('rejects an unexpected field', () => {
    const broken = clone(committed)
    broken.defects[0].answer = 'fixed'
    expect(validateAgainstSchema(schema, broken)).toContainEqual(
      expect.stringContaining('unexpected property "answer"')
    )
  })

  test('rejects a duplicate identifier', () => {
    const broken = clone(committed)
    broken.defects[1].id = broken.defects[0].id
    expect(validateRegistry(broken, ROOT)).toContainEqual(expect.stringContaining('duplicate id'))
  })

  test('rejects a not-applicable field that has a value', () => {
    const broken = clone(committed)
    broken.defects[0].notApplicable = [...broken.defects[0].notApplicable, 'title']
    expect(validateRegistry(broken, ROOT)).toContainEqual(
      expect.stringContaining('listed as not applicable but has a value')
    )
  })

  test('rejects an unresolvable comparison control', () => {
    const broken = clone(committed)
    broken.defects[0].controlFixtureId = 'does-not-exist'
    expect(validateRegistry(broken, ROOT)).toContainEqual(expect.stringContaining('controlFixtureId "does-not-exist"'))
  })

  test('rejects a URL with no source page', () => {
    const broken = clone(committed)
    const goose = broken.defects.find((defect) => defect.service === 'goose')
    goose.url = 'steps/does-not-exist/'
    expect(validateRegistry(broken, ROOT)).toContainEqual(expect.stringContaining('does not resolve to a source page'))
  })

  test('rejects a confirmed WCAG mapping without an independent review', () => {
    const broken = clone(committed)
    const goose = broken.defects.find((defect) => defect.service === 'goose')
    goose.wcag = [{ criterion: '1.1.1', status: 'confirmed', note: null }]
    expect(validateRegistry(broken, ROOT)).toContainEqual(
      expect.stringContaining('confirmed but no independent review is recorded')
    )
  })
})

test.describe('published outputs', () => {
  test('serves the catalogued manifest unchanged', async ({ request }) => {
    const response = await request.get('defects/manifest.json')
    expect(response.status()).toBe(200)

    const published = await response.json()
    expect(published.schemaVersion).toBe('known-defects-published/1')
    expect(published.registryVersion).toBe(committed.schemaVersion)
    expect(published.defects).toEqual(committed.defects)
  })

  test('serves the answer-key catalogue with a readable, filterable list', async ({ request }) => {
    const response = await request.get('defects/')
    expect(response.status()).toBe(200)

    const html = await response.text()
    expect(html).toContain('<h1>Known defect catalogue</h1>')
    expect(html).toContain('id="catalogue-filters"')
    expect(html).toContain('aria-live="polite"')

    for (const defect of committed.defects) {
      expect(html, defect.id).toContain(`id="defect-${defect.id}"`)
    }

    expect((html.match(/data-answer-key="[^"]+"/g) || [])).toHaveLength(19)
    expect((html.match(/data-fingerprint="A11Y-OCC-[0-9A-F]{12}"/g) || [])).toHaveLength(committed.defects.length)

    for (const label of ['Service', 'Category', 'WCAG criterion', 'ACT rule', 'Affected capability', 'Review status']) {
      expect(html).toContain(`>${label}</label>`)
    }
  })

  test('summarises every service, with counts that add up to the total', async ({ page }) => {
    await page.goto('defects/')

    const services = [...new Set(committed.defects.map((defect) => defect.service))]
    const rows = page.locator('#glance-services tbody tr')
    await expect(rows).toHaveCount(services.length)

    let sum = 0
    for (const service of services) {
      const row = rows.filter({ has: page.locator(`a[href="#service-${service}"]`) })
      await expect(row, service).toHaveCount(1)
      const count = Number((await row.locator('td.numeric').innerText()).trim())
      expect(count, service).toBe(committed.defects.filter((defect) => defect.service === service).length)
      await expect(row.locator('td').first(), service).not.toHaveText('No description recorded.')
      await expect(page.locator(`#service-${service}`)).toHaveCount(1)
      sum += count
    }

    expect(sum).toBe(committed.defects.length)
    await expect(page.locator('#glance-services tfoot td.numeric')).toHaveText(String(committed.defects.length))
    await expect(page.locator('.glance')).toContainText(`adds up to more than ${committed.defects.length}`)
    await expect(page.locator('#glance-people tbody tr')).toHaveCount(
      new Set(committed.defects.flatMap((defect) => defect.affectedCapabilities)).size
    )
  })

  test('starts each entry with badges for its service, WCAG failures and the people affected', async ({ page }) => {
    await page.goto('defects/')

    const badges = await page.evaluate(() => Object.fromEntries(
      [...document.querySelectorAll('.catalogue-card')].map((card) => [
        card.id.replace(/^defect-/, ''),
        [...card.querySelectorAll('.card-head .badge')].map((badge) => badge.textContent.trim())
      ])
    ))

    for (const defect of committed.defects) {
      const list = badges[defect.id]
      const failing = defect.wcag
        .filter((mapping) => ['claimed', 'candidate', 'confirmed'].includes(mapping.status))
        .map((mapping) => mapping.criterion)
      const wcag = failing.length > 0
        ? `WCAG ${failing.join(', ')}`
        : defect.wcag.length > 0 ? 'No WCAG failure claimed' : 'No WCAG mapping'

      expect(list[0], defect.id).toBe(defect.service)
      expect(list[1], defect.id).toBe(wcag)
      expect(list.length - 2, defect.id).toBe(defect.affectedCapabilities.length)
    }

    // Every icon is decorative and sits beside visible text.
    await expect(page.locator('svg.badge-icon:not([aria-hidden="true"])')).toHaveCount(0)
    expect(await page.locator('.badge').evaluateAll((elements) =>
      elements.filter((element) => element.textContent.trim() === '').length)).toBe(0)
    await expect(page.locator('.card-head h3 + .badges')).toHaveCount(committed.defects.length)
  })

  test('hides service sections with no matching defects when filtering', async ({ page }) => {
    await page.goto('defects/')
    const total = committed.defects.length
    const wombat = committed.defects.filter((defect) => defect.service === 'wombat').length

    await page.locator('#filter-service').selectOption('wombat')
    await expect(page.locator('section[aria-labelledby="service-wombat"]')).toBeVisible()
    await expect(page.locator('section[aria-labelledby="service-goose"]')).toBeHidden()
    await expect(page.locator('#catalogue-result')).toHaveText(`Showing ${wombat} of ${total} defects.`)

    await page.locator('#filter-service').selectOption('')
    await page.locator('#filter-capability').selectOption('deaf-or-hard-of-hearing')
    const goose = committed.defects.filter((defect) => defect.service === 'goose')
    const shown = goose.filter((defect) => defect.affectedCapabilities.includes('deaf-or-hard-of-hearing')).length
    await expect(page.locator('#service-goose .catalogue-count')).toHaveText(`(${shown} of ${goose.length} shown)`)

    await page.getByRole('button', { name: 'Reset filters' }).click()
    await expect(page.locator('#service-goose .catalogue-count')).toHaveText(`(${goose.length})`)
    await expect(page.locator('section[aria-labelledby^="service-"]:not([hidden])')).toHaveCount(
      new Set(committed.defects.map((defect) => defect.service)).size
    )
  })

  test('fits the catalogue and its badges into 320 pixels', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto('defects/')
    const { scroll, client } = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth
    }))
    expect(scroll).toBeLessThanOrEqual(client + 1)
  })

  test('publishes a spreadsheet export with a header row and one row per defect', async ({ request }) => {
    const response = await request.get('defects/known-defects.csv')
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('text/csv')

    const text = await response.text()
    const rows = text.trim().split(/\n/)
    expect(rows).toHaveLength(committed.defects.length + 1)

    for (const column of ['id', 'fingerprint', 'fingerprint_value', 'pattern_fingerprint', 'pattern_fingerprint_value', 'fingerprint_rule', 'fingerprint_locator', 'fingerprint_location', 'answer_key_number', 'aliases', 'description', 'locators', 'interaction_steps', 'review_dimensions']) {
      expect(rows[0], column).toContain(`"${column}"`)
    }

    for (const defect of committed.defects) {
      expect(text, defect.id).toContain(`"${defect.id}"`)
    }
  })

  test('serves the JSON Schema alongside the data', async ({ request }) => {
    const response = await request.get('defects/known-defects.schema.json')
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('application/json')

    const schema = await response.json()
    expect(schema.$schema).toBe('https://json-schema.org/draft/2020-12/schema')
    expect(schema.title).toBe('Record a Goose Sighting known-defect registry')
  })

  test('links to direct data downloads rather than GitHub HTML views', async ({ request }) => {
    const response = await request.get('defects/')
    expect(response.status()).toBe(200)

    const html = await response.text()
    expect(html).toContain('href="/record-a-goose-sighting/defects/known-defects.csv" download')
    expect(html).toContain('href="/record-a-goose-sighting/defects/known-defects.json" download')
    expect(html).toContain('href="/record-a-goose-sighting/defects/known-defects.schema.json" download')
    expect(html).toContain('Do not use “Save page as”')
    expect(html).not.toContain('Canonical spreadsheet export')
  })

  test('links each learner answer to its stable identifier', async ({ page }) => {
    await page.goto('steps/answers/')

    // The Easter eggs have their own section and are checked in
    // tests/easter-eggs.spec.js.
    const original = page.locator('#original-issues')
    const links = original.locator('a[data-defect-id]')
    const expected = committed.defects
      .filter((defect) => defect.aliases.some((alias) => alias.startsWith('answer-key:')))
      .map((defect) => defect.id)
    await expect(links).toHaveCount(expected.length)

    const ids = await links.evaluateAll((elements) =>
      elements.map((element) => element.dataset.defectId)
    )

    expect([...ids].sort()).toEqual([...expected].sort())

    const answerText = await original.innerText()
    expect((answerText.match(/A11Y-OCC-[0-9A-F]{12}/g) || [])).toHaveLength(expected.length)

    const catalogue = await page.request.get('defects/')
    expect(catalogue.status()).toBe(200)
    const html = await catalogue.text()
    for (const id of ids) {
      expect(html, id).toContain(`id="defect-${id}"`)
    }
  })

  test('generates the coverage matrices referenced by the registry documentation', () => {
    const coverage = readJson(ROOT, COVERAGE_PATH)
    expect(coverage.totals.defects).toBe(committed.counts.defects)
    expect(coverage.note).toContain('not WCAG success criteria achieved')

    const markdown = fs.readFileSync(path.join(ROOT, COVERAGE_MARKDOWN_PATH), 'utf8')
    expect(markdown).toContain('# Defect coverage')
    expect(markdown).toContain('## Defects by WCAG criterion')

    const known = fs.readFileSync(path.join(ROOT, MARKDOWN_PATH), 'utf8')
    expect(known).toContain('# Known defects')
    for (const defect of committed.defects) {
      expect(known, defect.id).toContain(`\`${defect.id}\``)
    }
  })
})
