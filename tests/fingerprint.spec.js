/**
 * Guards the published fingerprint contract.
 *
 * The expected values are copied from the normative golden vectors at
 * https://mgifford.github.io/ACCESSIBILITY.md/examples/fingerprints/README.html
 * Do not edit them to make an implementation pass.
 */
import fs from 'node:fs'
import path from 'node:path'

import { test, expect } from '@playwright/test'

import {
  computeOccurrenceFingerprint,
  computePatternFingerprint,
  displayId
} from '../scripts/lib/defects/fingerprint.mjs'

const ROOT = path.resolve(import.meta.dirname, '..')
const registry = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/known-defects.json'), 'utf8'))

const PATTERN_BASELINE = {
  target: { scope_type: 'repository', scope_id: 'https://github.com/example/product' },
  rule: { namespace: 'axe-core', id: 'color-contrast' },
  locator: { type: 'css', normalization_profile: 'a11y/css-locator/v1', value: '#edit-submit' },
  state_key: null
}

const PATTERN_BASELINE_VALUE = 'e7c842e0e569532a337ec96e057ffe58e6e6521a5307c97f16980fdf1e1f43ca'

const OCCURRENCE_BASELINE = {
  pattern_fingerprint: {
    profile: 'a11y/pattern/v1',
    algorithm: 'sha-256',
    value: PATTERN_BASELINE_VALUE
  },
  location: {
    scope: 'route-pattern',
    normalization_profile: 'a11y/route/v1',
    key: '/node/[nid]'
  },
  test_profile: null
}

test.describe('published fingerprint vectors', () => {
  test('PV-01 baseline matches the normative pattern digest', () => {
    const value = computePatternFingerprint(PATTERN_BASELINE)
    expect(value).toBe(PATTERN_BASELINE_VALUE)
    expect(displayId('A11Y-PAT', value)).toBe('A11Y-PAT-E7C842E0E569')
  })

  test('object key order does not change the pattern digest', () => {
    const reordered = {
      state_key: null,
      locator: {
        value: '#edit-submit',
        type: 'css',
        normalization_profile: 'a11y/css-locator/v1'
      },
      rule: { id: 'color-contrast', namespace: 'axe-core' },
      target: {
        scope_id: 'https://github.com/example/product',
        scope_type: 'repository'
      }
    }
    expect(computePatternFingerprint(reordered)).toBe(PATTERN_BASELINE_VALUE)
  })

  test('a changed state key changes the pattern digest', () => {
    const value = computePatternFingerprint({ ...PATTERN_BASELINE, state_key: 'expanded' })
    expect(value).toBe('0b3ff8a82f0f6065c5e5670ba1ac6c33a8233834000e7aae7d4946c915077e7f')
  })

  test('OV-01 baseline matches the normative occurrence digest', () => {
    const value = computeOccurrenceFingerprint(OCCURRENCE_BASELINE)
    expect(value).toBe('bb20023fd9626160a1ef2ca8c4e97e2e5296eb21040d077ac3488c867f31a728')
    expect(displayId('A11Y-OCC', value)).toBe('A11Y-OCC-BB20023FD962')
  })

  test('rejects the wrong profile, algorithm or shortened pattern value', () => {
    expect(() => computePatternFingerprint({ ...PATTERN_BASELINE, severity: 'major' })).toThrow(/exactly these keys/)
    expect(() => computePatternFingerprint({ ...PATTERN_BASELINE, target: { scope_type: 'page' } })).toThrow(/scope_id/)
    expect(() => computeOccurrenceFingerprint({ ...OCCURRENCE_BASELINE, test_profile: 'desktop' })).not.toThrow()
    expect(() => computeOccurrenceFingerprint({ ...OCCURRENCE_BASELINE, pattern_fingerprint: { ...OCCURRENCE_BASELINE.pattern_fingerprint, value: 'A11Y-PAT-E7C842E0E569' } })).toThrow(/64 lowercase/)
    expect(() => computeOccurrenceFingerprint({ ...OCCURRENCE_BASELINE, pattern_fingerprint: { ...OCCURRENCE_BASELINE.pattern_fingerprint, profile: 'a11y/pattern/v2' } })).toThrow(/a11y\/pattern\/v1/)
  })
})

test.describe('registry fingerprints', () => {
  test('every defect has a full, unique occurrence fingerprint', () => {
    const values = new Set()
    const displays = new Set()

    for (const defect of registry.defects) {
      const fingerprint = defect.fingerprint
      expect(fingerprint, defect.id).toBeTruthy()
      expect(fingerprint.profile, defect.id).toBe('a11y/occurrence/v1')
      expect(fingerprint.value, defect.id).toMatch(/^[0-9a-f]{64}$/)
      expect(fingerprint.displayId, defect.id).toBe(displayId('A11Y-OCC', fingerprint.value))
      expect(fingerprint.pattern.value, defect.id).toMatch(/^[0-9a-f]{64}$/)
      expect(fingerprint.pattern.displayId, defect.id).toBe(displayId('A11Y-PAT', fingerprint.pattern.value))
      expect(fingerprint.location.scope, defect.id).toBe('exact-resource')
      expect(fingerprint.location.key, defect.id).toMatch(/^\//)

      expect(values.has(fingerprint.value), defect.id).toBe(false)
      values.add(fingerprint.value)
      expect(displays.has(fingerprint.displayId), defect.id).toBe(false)
      displays.add(fingerprint.displayId)
    }
  })

  test('every stored fingerprint can be recomputed from its recorded input', () => {
    for (const defect of registry.defects) {
      const fingerprint = defect.fingerprint
      const pattern = computePatternFingerprint(fingerprint.pattern.input)
      expect(pattern, defect.id).toBe(fingerprint.pattern.value)

      const occurrence = computeOccurrenceFingerprint({
        pattern_fingerprint: {
          profile: 'a11y/pattern/v1',
          algorithm: 'sha-256',
          value: pattern
        },
        location: fingerprint.location,
        test_profile: fingerprint.test_profile
      })
      expect(occurrence, defect.id).toBe(fingerprint.value)
    }
  })

  test('pattern identities are declared for every defect', () => {
    const patterns = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/defect-patterns.json'), 'utf8'))
    expect(Object.keys(patterns.patterns)).toHaveLength(registry.defects.length)
    for (const defect of registry.defects) {
      expect(patterns.patterns[defect.id], defect.id).toBeTruthy()
    }
  })
})
