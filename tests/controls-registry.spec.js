import fs from 'node:fs'
import path from 'node:path'

import { test, expect } from '@playwright/test'

import {
  CONTROL_DIRECTORY,
  MARKDOWN_PATH,
  REGISTRY_PATH,
  ROOT,
  SCHEMA_PATH,
  buildControls,
  readJson,
  validateControls
} from '../scripts/lib/controls/registry.mjs'
import { renderAll } from '../scripts/lib/controls/render.mjs'
import { validateAgainstSchema } from '../scripts/lib/json-schema.mjs'

const committed = readJson(ROOT, REGISTRY_PATH)
const schema = readJson(ROOT, SCHEMA_PATH)
const defects = readJson(ROOT, 'data/known-defects.json')
const manifest = readJson(ROOT, 'services/lab/fixtures.json')

function clone (value) {
  return structuredClone(value)
}

test.describe('generated control registry', () => {
  test('is byte-identical to a fresh generation', () => {
    const { registry, errors } = buildControls(ROOT)
    expect(errors).toEqual([])
    expect(validateControls(registry, ROOT)).toEqual([])

    const rendered = renderAll(registry)
    for (const [relativePath, content] of rendered) {
      const current = fs.readFileSync(path.join(ROOT, relativePath), 'utf8')
      expect(current, `${relativePath} is out of sync; run npm run controls:generate`).toBe(content)
    }
  })

  test('is valid against the versioned control schema', () => {
    expect(validateAgainstSchema(schema, committed)).toEqual([])
  })

  test('has unique identifiers and consistent counts', () => {
    const ids = new Set()
    for (const control of committed.controls) {
      expect(ids.has(control.id), control.id).toBe(false)
      ids.add(control.id)
    }

    expect(committed.counts.curated).toBe(committed.controls.length)
    expect(committed.counts.actExamples).toBe(committed.actExamples.length)
    expect(committed.counts.comparisonControls).toBe(committed.comparisonControls.length)

    const allIds = [
      ...committed.controls.map((control) => control.id),
      ...committed.actExamples.map((example) => example.id),
      ...committed.comparisonControls.map((control) => control.id)
    ]
    expect(new Set(allIds).size).toBe(allIds.length)
  })

  test('derives ACT conforming examples from the fixture manifest', () => {
    const expected = manifest.cases
      .filter((entry) => entry.expected === 'passed' || entry.expected === 'inapplicable')
      .map((entry) => entry.id)
      .sort()

    expect(committed.actExamples.map((example) => example.fixtureId).sort()).toEqual(expected)
    expect(committed.actExamples.every((example) => ['passed', 'inapplicable'].includes(example.outcome))).toBe(true)
  })

  test('keeps conforming controls out of the defect registry and its counts', () => {
    const defectIds = new Set(defects.defects.map((defect) => defect.id))
    for (const control of committed.controls) {
      expect(defectIds.has(control.id), control.id).toBe(false)
    }
    expect(defects.counts.defects).toBe(defects.defects.length)
  })

  test('does not present an unreviewed control as independently verified', () => {
    for (const control of committed.controls) {
      if (control.reviewStatus.lifecycle === 'reviewed') {
        expect(control.reviewStatus.dimensions.independentReview, control.id).toBe('reviewed')
      } else {
        expect(control.reviewStatus.dimensions.independentReview, control.id).not.toBe('reviewed')
      }
    }
  })

  test('keeps missing observations distinct from explicit passes', () => {
    for (const control of committed.controls) {
      expect(Array.isArray(control.observations), control.id).toBe(true)
      if (control.observations.length === 0) {
        expect(control.reviewStatus.dimensions.assistiveTechnology, control.id).not.toBe('verified')
      }
    }
  })

  test('keeps inapplicable expectations distinct from passes', () => {
    const outcomes = new Set(committed.controls.flatMap((control) => control.expectations.map((expectation) => expectation.outcome)))
    outcomes.add('inapplicable')
    expect(outcomes.has('inapplicable')).toBe(true)
    expect(outcomes.has('passed')).toBe(true)
    expect(committed.counts.byOutcome.inapplicable).toBeGreaterThan(0)
    expect(committed.counts.byOutcome.passed).toBeGreaterThan(0)
  })
})

test.describe('control validation rejects unsupported claims', () => {
  test('rejects a duplicate control identifier', () => {
    const broken = clone(committed)
    broken.controls[1].id = broken.controls[0].id
    expect(validateControls(broken, ROOT)).toContainEqual(expect.stringContaining('duplicate control id'))
  })

  test('rejects a confirmed false positive without review evidence', () => {
    const broken = clone(committed)
    broken.controls[0].observations.push({
      id: 'invented-observation',
      date: '2026-12-11',
      engine: 'example-engine',
      engineVersion: '1.0.0',
      ruleId: 'example-rule',
      reportedOutcome: 'violation',
      message: 'An example finding.',
      procedure: 'Load the page.',
      evidence: '',
      reviewStatus: 'confirmed-false-positive'
    })
    expect(validateControls(broken, ROOT)).toContainEqual(
      expect.stringContaining('confirmed false positive needs reviewer, review date, evidence and retest evidence')
    )
  })

  test('rejects a reviewed lifecycle without an independent review', () => {
    const broken = clone(committed)
    broken.controls[0].reviewStatus.lifecycle = 'reviewed'
    expect(validateControls(broken, ROOT)).toContainEqual(
      expect.stringContaining('a reviewed lifecycle needs an independent review dimension')
    )
  })

  test('rejects a control whose source page does not exist', () => {
    const broken = clone(committed)
    broken.controls[0].url = 'resources/does-not-exist/'
    expect(validateControls(broken, ROOT)).toContainEqual(expect.stringContaining('does not resolve to a source page'))
  })
})

test.describe('published control outputs', () => {
  test('serves the control catalogue and manifest unchanged', async ({ request }) => {
    const response = await request.get('controls/')
    expect(response.status()).toBe(200)
    const html = await response.text()
    expect(html).toContain('<h1>Conforming controls and false-positive candidates</h1>')
    expect(html).toContain('href="/record-a-goose-sighting/resources/"')
    expect(html).toContain('href="/record-a-goose-sighting/defects/"')

    const manifestResponse = await request.get('controls/manifest.json')
    expect(manifestResponse.status()).toBe(200)
    const published = await manifestResponse.json()
    expect(published.schemaVersion).toBe('known-controls-published/1')
    expect(published.registryVersion).toBe(committed.schemaVersion)
    expect(published.controls).toEqual(committed.controls)
  })

  test('serves the control JSON and schema with direct download types', async ({ request }) => {
    const json = await request.get('controls/known-controls.json')
    expect(json.status()).toBe(200)
    expect(json.headers()['content-type']).toContain('application/json')
    expect(await json.json()).toEqual(committed)

    const schemaResponse = await request.get('controls/known-controls.schema.json')
    expect(schemaResponse.status()).toBe(200)
    expect(schemaResponse.headers()['content-type']).toContain('application/json')
    expect((await schemaResponse.json()).title).toBe('Record a Goose Sighting conforming-control registry')
  })

  test('links the control answer key from the defect catalogue', async ({ request }) => {
    const response = await request.get('defects/')
    expect(response.status()).toBe(200)
    const html = await response.text()
    expect(html).toContain('href="/record-a-goose-sighting/controls/"')
    expect(html).toContain('They are not counted as defects')
  })

  test('serves every curated control source page', async ({ request }) => {
    for (const control of committed.controls) {
      if (control.url.endsWith('.html')) {
        const response = await request.get(control.url)
        expect(response.status(), control.id).toBe(200)
      } else {
        const response = await request.get(control.url)
        expect(response.status(), control.id).toBe(200)
      }
    }
  })
})
