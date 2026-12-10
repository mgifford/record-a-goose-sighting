/**
 * Fingerprints for declared defects, using the published and immutable
 * `a11y/pattern/v1` and `a11y/occurrence/v1` profiles from ACCESSIBILITY.md.
 *
 * Normative computation:
 *   lowercase-hex(SHA-256(UTF-8(JCS-canonicalize(fingerprint-input))))
 *
 * The profile name is part of the canonicalized input. Do not replace this
 * with JSON.stringify, a delimiter-joined string, or a hand-maintained hash.
 */
import crypto from 'node:crypto'

import canonicalize from 'canonicalize'

export const PATTERN_PROFILE = 'a11y/pattern/v1'
export const OCCURRENCE_PROFILE = 'a11y/occurrence/v1'
export const ALGORITHM = 'sha-256'
export const REPOSITORY_SCOPE = 'https://github.com/mgifford/record-a-goose-sighting'

const HEX64 = /^[0-9a-f]{64}$/
const PATTERN_SCOPES = new Set([
  'repository',
  'product',
  'site-origin',
  'package',
  'component-library',
  'project-namespace'
])
const OCCURRENCE_SCOPES = new Set(['exact-resource', 'route-pattern', 'component-state', 'unknown'])
const LOCATOR_TYPES = new Set([
  'css',
  'xpath',
  'test-id',
  'accessibility-tree',
  'component',
  'html-fragment',
  'human-description',
  'unknown'
])

function fail (message) {
  throw new TypeError(message)
}

function assertExactKeys (value, expected, label) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    fail(`${label} must be an object`)
  }

  const actual = Object.keys(value).sort()
  const wanted = [...expected].sort()
  if (actual.length !== wanted.length || actual.some((key, index) => key !== wanted[index])) {
    fail(`${label} must have exactly these keys: ${wanted.join(', ')}`)
  }
}

function assertString (value, label) {
  if (typeof value !== 'string' || value.length === 0) fail(`${label} must be a non-empty string`)
}

export function sha256Hex (value) {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex')
}

export function displayId (prefix, digest) {
  if (!HEX64.test(digest)) fail('displayId requires a 64-character lowercase hexadecimal digest')
  return `${prefix}-${digest.slice(0, 12).toUpperCase()}`
}

export function computePatternFingerprint (input) {
  assertExactKeys(input, ['target', 'rule', 'locator', 'state_key'], 'pattern input')

  assertExactKeys(input.target, ['scope_type', 'scope_id'], 'target')
  if (!PATTERN_SCOPES.has(input.target.scope_type)) fail('target.scope_type is not a supported pattern scope')
  assertString(input.target.scope_id, 'target.scope_id')

  assertExactKeys(input.rule, ['namespace', 'id'], 'rule')
  assertString(input.rule.namespace, 'rule.namespace')
  assertString(input.rule.id, 'rule.id')

  assertExactKeys(input.locator, ['type', 'normalization_profile', 'value'], 'locator')
  if (!LOCATOR_TYPES.has(input.locator.type)) fail('locator.type is not a supported pattern locator type')
  assertString(input.locator.normalization_profile, 'locator.normalization_profile')
  assertString(input.locator.value, 'locator.value')

  if (input.state_key !== null && typeof input.state_key !== 'string') {
    fail('state_key must be a string or null')
  }

  const canonical = canonicalize({ ...input, profile: PATTERN_PROFILE })
  return sha256Hex(canonical)
}

export function computeOccurrenceFingerprint (input) {
  assertExactKeys(input, ['pattern_fingerprint', 'location', 'test_profile'], 'occurrence input')

  assertExactKeys(input.pattern_fingerprint, ['profile', 'algorithm', 'value'], 'pattern_fingerprint')
  if (input.pattern_fingerprint.profile !== PATTERN_PROFILE) fail('pattern_fingerprint.profile must be a11y/pattern/v1')
  if (input.pattern_fingerprint.algorithm !== ALGORITHM) fail('pattern_fingerprint.algorithm must be sha-256')
  if (!HEX64.test(input.pattern_fingerprint.value)) fail('pattern_fingerprint.value must be 64 lowercase hexadecimal characters')

  assertExactKeys(input.location, ['scope', 'normalization_profile', 'key'], 'location')
  if (!OCCURRENCE_SCOPES.has(input.location.scope)) fail('location.scope is not a supported occurrence scope')
  assertString(input.location.normalization_profile, 'location.normalization_profile')
  assertString(input.location.key, 'location.key')

  if (input.test_profile !== null && typeof input.test_profile !== 'string') {
    fail('test_profile must be a string or null')
  }

  const canonical = canonicalize({ ...input, profile: OCCURRENCE_PROFILE })
  return sha256Hex(canonical)
}

const LOCATOR_TYPE_MAP = {
  css: 'css',
  xpath: 'xpath',
  'absolute-xpath': 'xpath',
  id: 'css',
  role: 'accessibility-tree',
  text: 'human-description',
  'dom-fingerprint': 'html-fragment',
  'document-scope': 'unknown',
  'document-title': 'human-description',
  component: 'component'
}

function locatorValue (locator) {
  if (locator.type === 'id') return `#${locator.value}`
  if (locator.type === 'role') {
    const parts = [`role=${locator.role}`]
    if (locator.name) parts.push(`name=${locator.name}`)
    return parts.join(';')
  }
  if (locator.type === 'document-scope') return 'document'
  if (locator.type === 'document-title') return locator.value || 'document title'
  return locator.value || locator.name || locator.note || 'unknown'
}

function patternLocator (defect) {
  const locator = defect.locators[0]
  if (!locator) fail(`${defect.id} has no locator`)

  const type = LOCATOR_TYPE_MAP[locator.type] || 'unknown'
  const isCss = type === 'css'
  const value = locatorValue(locator)

  const context = []
  if (locator.framePath?.length) context.push(`frame=${locator.framePath.join(' > ')}`)
  if (locator.shadowPath?.length) context.push(`shadow=${locator.shadowPath.join(' > ')}`)

  return {
    type,
    normalization_profile: isCss ? 'a11y/css-locator/v1' : 'a11y/exact-resource/v1',
    value: context.length === 0 ? value : `${value};${context.join(';')}`
  }
}

export function occurrenceLocation (defect) {
  const path = defect.url.startsWith('/') ? defect.url : `/${defect.url}`
  return {
    scope: 'exact-resource',
    normalization_profile: 'a11y/exact-resource/v1',
    key: `${path}${defect.fragment ? `#${defect.fragment}` : ''}`
  }
}

export function buildDefectFingerprint (defect, pattern) {
  if (!pattern || typeof pattern !== 'object') fail(`${defect.id} has no pattern identity`)
  assertExactKeys(pattern, ['namespace', 'id'], `pattern identity for ${defect.id}`)
  assertString(pattern.namespace, `pattern namespace for ${defect.id}`)
  assertString(pattern.id, `pattern id for ${defect.id}`)

  const patternInput = {
    target: {
      scope_type: 'repository',
      scope_id: REPOSITORY_SCOPE
    },
    rule: {
      namespace: pattern.namespace,
      id: pattern.id
    },
    locator: patternLocator(defect),
    state_key: defect.locators[0]?.phase ?? null
  }

  const patternValue = computePatternFingerprint(patternInput)
  const location = occurrenceLocation(defect)
  const value = computeOccurrenceFingerprint({
    pattern_fingerprint: {
      profile: PATTERN_PROFILE,
      algorithm: ALGORITHM,
      value: patternValue
    },
    location,
    test_profile: null
  })

  return {
    profile: OCCURRENCE_PROFILE,
    algorithm: ALGORITHM,
    value,
    displayId: displayId('A11Y-OCC', value),
    pattern: {
      profile: PATTERN_PROFILE,
      algorithm: ALGORITHM,
      value: patternValue,
      displayId: displayId('A11Y-PAT', patternValue),
      input: patternInput
    },
    location,
    test_profile: null
  }
}
