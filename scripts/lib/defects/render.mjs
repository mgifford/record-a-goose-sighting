/**
 * Renders every generated representation of the defect registry: the
 * committed JSON, the generated Markdown, the coverage matrices, the public
 * answer-key catalogue and the published manifest consumed by Open Scans.
 *
 * All output is deterministic: no timestamps, stable ordering, stable
 * whitespace. `defects:check-sync` compares regenerated output with the
 * committed files byte for byte.
 */
import {
  COVERAGE_MARKDOWN_PATH,
  COVERAGE_PATH,
  CSV_PATH,
  MARKDOWN_PATH,
  REGISTRY_PATH
} from './registry.mjs'

export const DEFAULT_SITE_URL = 'https://mgifford.github.io/record-a-goose-sighting/'
export const DEFAULT_BASE = '/record-a-goose-sighting/'

export function normalizeBase (value = process.env.SITE_BASE || DEFAULT_BASE) {
  const inner = String(value || '/').replace(/^\/+|\/+$/g, '')
  return inner === '' ? '/' : `/${inner}/`
}

export function normalizeSiteUrl (value = process.env.SITE_URL || DEFAULT_SITE_URL) {
  return `${String(value).replace(/\/+$/, '')}/`
}

function escapeHtml (value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function escapeMarkdown (value) {
  return String(value ?? '').replaceAll('|', '\\|').replaceAll('\n', ' ')
}

function code (value) {
  return `\`${String(value).replaceAll('`', "'")}\``
}

function joinOrNone (values, formatter = (value) => value) {
  return values.length === 0 ? 'none' : values.map(formatter).join('; ')
}

function answerKeyNumber (defect) {
  const alias = defect.aliases.find((value) => value.startsWith('answer-key:'))
  return alias ? Number(alias.split(':')[1]) : null
}

export function compareDefects (first, second) {
  const firstKey = answerKeyNumber(first)
  const secondKey = answerKeyNumber(second)
  if (firstKey !== null && secondKey !== null) return firstKey - secondKey
  if (firstKey !== null) return -1
  if (secondKey !== null) return 1
  return first.id.localeCompare(second.id)
}

export function defectUrl (defect, siteUrl = normalizeSiteUrl()) {
  return `${siteUrl}${defect.url}${defect.fragment ? `#${defect.fragment}` : ''}`
}

function locatorLabel (locator) {
  const parts = [locator.type]
  if (locator.role) parts.push(locator.role)
  if (locator.name) parts.push(`"${locator.name}"`)
  if (locator.value) parts.push(code(locator.value))
  if (locator.framePath?.length) parts.push(`frame: ${locator.framePath.join(' > ')}`)
  if (locator.shadowPath?.length) parts.push(`shadow: ${locator.shadowPath.join(' > ')}`)
  if (locator.note) parts.push(locator.note)
  return parts.join(' ')
}

function comparisonControlLabel (defect) {
  if (defect.controlFixtureId) return code(defect.controlFixtureId)
  const controls = defect.relatedElements.filter((element) => element.purpose === 'comparison-control')
  if (controls.length === 0) return 'none recorded'
  return controls.map((element) => `${code(element.css || element.role || element.note || 'control')}${element.note ? ` (${escapeMarkdown(element.note)})` : ''}`).join('; ')
}

function wcagLabel (mapping) {
  return `${mapping.criterion} (${mapping.status})`
}

function actLabel (mapping) {
  return `${mapping.ruleId} ${mapping.status}`
}

function reviewLabel (reviewStatus) {
  const dimensions = Object.entries(reviewStatus.dimensions)
    .map(([key, value]) => `${key}: ${value}`)
    .join(', ')
  return `${reviewStatus.lifecycle} (${dimensions})`
}

export function renderRegistryJson (registry) {
  return `${JSON.stringify(registry, null, 2)}\n`
}

function csvCell (value) {
  const text = String(value ?? '')
    .replace(/\r?\n/g, ' ')
    .trim()
  return `"${text.replaceAll('"', '""')}"`
}

function csvList (values, formatter = (value) => value) {
  return values.length === 0 ? '' : values.map(formatter).join('; ')
}

function csvLocator (locator) {
  const parts = [locator.type]
  if (locator.role) parts.push(`role=${locator.role}`)
  if (locator.name) parts.push(`name="${locator.name}"`)
  if (locator.value) parts.push(`value=${locator.value}`)
  if (locator.phase) parts.push(`phase=${locator.phase}`)
  if (locator.framePath?.length) parts.push(`frame=${locator.framePath.join(' > ')}`)
  if (locator.shadowPath?.length) parts.push(`shadow=${locator.shadowPath.join(' > ')}`)
  if (locator.note) parts.push(locator.note)
  return parts.join(' ')
}

function csvStep (step) {
  const parts = [step.action]
  if (step.selector) parts.push(step.selector)
  if (step.value !== undefined && step.value !== null) parts.push(String(step.value))
  if (step.key) parts.push(`key ${step.key}`)
  if (step.state) parts.push(step.state)
  if (step.note) parts.push(step.note)
  return parts.join(' ')
}

/**
 * One row per defect, for people who work in a spreadsheet. The CSV is
 * generated from the same registry as the JSON, so it cannot drift.
 */
export function renderCsv (registry, { siteUrl = normalizeSiteUrl() } = {}) {
  const header = [
    'id',
    'fingerprint',
    'fingerprint_value',
    'pattern_fingerprint',
    'pattern_fingerprint_value',
    'fingerprint_rule',
    'fingerprint_locator',
    'fingerprint_location',
    'answer_key_number',
    'aliases',
    'title',
    'description',
    'service',
    'page_url',
    'catalogue_url',
    'component',
    'category',
    'classification',
    'wcag',
    'act_rules',
    'affected_capabilities',
    'preconditions',
    'interaction_steps',
    'locators',
    'expected_behaviour',
    'actual_behaviour',
    'user_impact',
    'detection_methods',
    'manual_tests',
    'review_lifecycle',
    'review_dimensions',
    'evidence',
    'comparison_control',
    'provenance'
  ]

  const rows = registry.defects.map((defect) => {
    const controls = defect.controlFixtureId
      ? [defect.controlFixtureId]
      : defect.relatedElements
        .filter((element) => element.purpose === 'comparison-control')
        .map((element) => element.css || element.role || element.note || 'control')

    const provenance = [defect.provenance?.origin, ...(defect.provenance?.derivedFrom ?? [])]
      .filter(Boolean)

    return [
      defect.id,
      defect.fingerprint?.displayId ?? '',
      defect.fingerprint?.value ?? '',
      defect.fingerprint?.pattern.displayId ?? '',
      defect.fingerprint?.pattern.value ?? '',
      defect.fingerprint ? `${defect.fingerprint.pattern.input.rule.namespace}:${defect.fingerprint.pattern.input.rule.id}` : '',
      defect.fingerprint ? `${defect.fingerprint.pattern.input.locator.type}:${defect.fingerprint.pattern.input.locator.value}` : '',
      defect.fingerprint ? `${defect.fingerprint.location.scope}:${defect.fingerprint.location.key}` : '',
      answerKeyNumber(defect) ?? '',
      defect.aliases.join('; '),
      defect.title,
      defect.description,
      defect.service,
      defectUrl(defect, siteUrl),
      `${siteUrl}defects/#defect-${defect.id}`,
      defect.component,
      defect.category,
      defect.classification,
      csvList(defect.wcag, (mapping) => `${mapping.criterion} (${mapping.status})`),
      csvList(defect.actRules, (mapping) => `${mapping.ruleId} (${mapping.status})`),
      defect.affectedCapabilities.join('; '),
      defect.preconditions.join('; '),
      defect.interactionSteps.map(csvStep).join('; '),
      defect.locators.map(csvLocator).join('; '),
      defect.expectedBehaviour,
      defect.actualBehaviour,
      defect.userImpact,
      defect.detection.expectedMethods.join('; '),
      defect.manualTests.join('; '),
      defect.reviewStatus.lifecycle,
      csvList(Object.entries(defect.reviewStatus.dimensions), ([key, value]) => `${key}=${value}`),
      [...defect.evidence.tests, ...(defect.evidence.commands ?? [])].join('; '),
      controls.join('; '),
      provenance.join('; ')
    ].map(csvCell).join(',')
  })

  return [header.map(csvCell).join(','), ...rows].join('\n') + '\n'
}

export function renderMarkdown (registry, { siteUrl = normalizeSiteUrl() } = {}) {
  const lines = []
  lines.push('# Known defects')
  lines.push('')
  lines.push('<!-- Generated by `npm run defects:generate` from the authoritative source records. Do not edit this file by hand. -->')
  lines.push('')
  lines.push(`- [Download the JSON registry](${siteUrl}defects/known-defects.json) ([source](../data/known-defects.json)).`)
  lines.push(`- [Download the CSV spreadsheet](${siteUrl}defects/known-defects.csv) ([source](../data/known-defects.csv)).`)
  lines.push('- [Defect data guide](DEFECT-DATA.md) describes the JSON structure and CSV columns.')
  lines.push('')
  lines.push('This is the answer key. It is not part of a blind evaluation, and an entry here is a declared')
  lines.push('defect with a stated expected outcome, not proof that a person has experienced the barrier.')
  lines.push('')
  lines.push(`The registry describes **${registry.counts.defects} defects** across ${Object.keys(registry.counts.byService).length} services.`)
  lines.push('')
  lines.push('An expected outcome is a hypothesis until the review dimensions show an independent review.')
  lines.push('')
  lines.push('## Coverage at a glance')
  lines.push('')
  lines.push('| Dimension | Count |')
  lines.push('| :--- | ---: |')
  lines.push(`| Defects | ${registry.counts.defects} |`)
  for (const [service, count] of Object.entries(registry.counts.byService)) {
    lines.push(`| Service: ${escapeMarkdown(service)} | ${count} |`)
  }
  for (const [classification, count] of Object.entries(registry.counts.byClassification)) {
    lines.push(`| Classification: ${escapeMarkdown(classification)} | ${count} |`)
  }
  lines.push('')
  lines.push('See [DEFECT-COVERAGE.md](DEFECT-COVERAGE.md) for WCAG, ACT, capability, detection and')
  lines.push('assistive-technology matrices.')
  lines.push('')
  lines.push('## Sources')
  lines.push('')
  lines.push('The registry is generated from these files. Each digest is the SHA-256 of the committed source.')
  lines.push('')
  lines.push('| Source | Kind | SHA-256 |')
  lines.push('| :--- | :--- | :--- |')
  for (const source of registry.sources) {
    lines.push(`| ${code(source.path)} | ${escapeMarkdown(source.kind)} | ${code(source.sha256)} |`)
  }
  lines.push('')

  const services = [...new Set(registry.defects.map((defect) => defect.service))]
  for (const service of services) {
    const defects = registry.defects.filter((defect) => defect.service === service).sort(compareDefects)
    lines.push(`## Service: ${escapeMarkdown(service)} (${defects.length})`)
    lines.push('')

    for (const defect of defects) {
      lines.push(`### ${code(defect.id)} ${escapeMarkdown(defect.title)}`)
      lines.push('')
      lines.push(`- **Page:** [${escapeMarkdown(defect.url)}](${defectUrl(defect, siteUrl)})`)
      if (defect.fingerprint) {
        lines.push(`- **Fingerprint:** ${code(defect.fingerprint.displayId)} (${code(defect.fingerprint.value)})`)
        lines.push(`- **Pattern fingerprint:** ${code(defect.fingerprint.pattern.displayId)} (${code(defect.fingerprint.pattern.value)})`)
      }
      if (defect.fixtureId) lines.push(`- **Fixture:** ${code(defect.fixtureId)}`)
      if (defect.component) lines.push(`- **Component:** ${escapeMarkdown(defect.component)}`)
      lines.push(`- **Category:** ${escapeMarkdown(defect.category)}`)
      lines.push(`- **Classification:** ${escapeMarkdown(defect.classification)}`)
      lines.push(`- **WCAG:** ${joinOrNone(defect.wcag, wcagLabel)}`)
      lines.push(`- **ACT rules:** ${joinOrNone(defect.actRules, actLabel)}`)
      lines.push(`- **Locators:** ${joinOrNone(defect.locators, locatorLabel)}`)
      lines.push(`- **Preconditions:** ${joinOrNone(defect.preconditions, escapeMarkdown)}`)
      lines.push(`- **Interaction:** ${joinOrNone(defect.interactionSteps, (step) => `${step.action}${step.selector ? ` ${code(step.selector)}` : ''}${step.key ? ` ${code(step.key)}` : ''}`)}`)
      lines.push(`- **Expected behaviour:** ${escapeMarkdown(defect.expectedBehaviour)}`)
      lines.push(`- **Actual behaviour:** ${escapeMarkdown(defect.actualBehaviour)}`)
      lines.push(`- **User impact:** ${escapeMarkdown(defect.userImpact)}`)
      lines.push(`- **Affected capabilities:** ${joinOrNone(defect.affectedCapabilities, escapeMarkdown)}`)
      lines.push(`- **Detection:** ${joinOrNone(defect.detection.expectedMethods, escapeMarkdown)}${defect.detection.note ? `. ${escapeMarkdown(defect.detection.note)}` : ''}`)
      lines.push(`- **Manual test:** ${joinOrNone(defect.manualTests, escapeMarkdown)}`)
      if (defect.assistiveTechnologyTests.length > 0) {
        lines.push(`- **Assistive technology:** ${joinOrNone(defect.assistiveTechnologyTests, (test) => `${escapeMarkdown(test.platform)} / ${escapeMarkdown(test.browser)} / ${escapeMarkdown(test.assistiveTechnology)}: ${test.status}`)}`)
      }
      if (defect.detection.observed.length > 0) {
        lines.push(`- **Engine observations:** ${joinOrNone(defect.detection.observed, (observation) => `${observation.engine}${observation.engineVersion ? ` ${observation.engineVersion}` : ''} ${observation.result}${observation.ruleId ? ` (${observation.ruleId})` : ''} on ${observation.date}`)}`)
      }
      lines.push(`- **Review:** ${reviewLabel(defect.reviewStatus)}`)
      if (defect.reviewStatus.note) lines.push(`- **Review note:** ${escapeMarkdown(defect.reviewStatus.note)}`)
      lines.push(`- **Comparison control:** ${comparisonControlLabel(defect)}`)
      lines.push(`- **Evidence:** ${joinOrNone([...defect.evidence.assertions, ...defect.evidence.tests, ...defect.evidence.artifacts], escapeMarkdown)}`)
      lines.push(`- **Sources:** ${joinOrNone(defect.sources, (source) => `[${escapeMarkdown(source.title)}](${source.url})`)}`)
      lines.push(`- **Provenance:** ${defect.provenance.origin} from ${defect.provenance.derivedFrom.map((file) => code(file)).join(', ')}`)
      if (defect.notApplicable.length > 0) {
        lines.push(`- **Not applicable:** ${defect.notApplicable.map((field) => code(field)).join(', ')}`)
      }
      lines.push('')
    }
  }

  return `${lines.join('\n').replace(/\n+$/, '')}\n`
}

function table (lines, heading, counts, label) {
  lines.push(`## ${heading}`)
  lines.push('')
  if (Object.keys(counts).length === 0) {
    lines.push('No defects represent this dimension.')
    lines.push('')
    return
  }
  lines.push(`| ${label} | Defects |`)
  lines.push('| :--- | ---: |')
  for (const [key, value] of Object.entries(counts)) {
    lines.push(`| ${escapeMarkdown(key)} | ${value} |`)
  }
  lines.push('')
}

const TOTAL_LABELS = {
  defects: 'Declared defects',
  services: 'Fictional services',
  categories: 'Defect categories',
  wcagCriteria: 'WCAG criteria represented',
  actRules: 'ACT rules represented',
  capabilities: 'Affected capabilities',
  detectionMethods: 'Expected detection methods',
  withComparisonControl: 'Defects with a comparison control',
  interactionDependent: 'Interaction-dependent defects',
  independentlyReviewed: 'Independently reviewed',
  unreviewed: 'Unreviewed',
  assistiveTechnologyTests: 'Recorded AT procedures',
  defectsWithAssistiveTechnologyTests: 'Defects with an AT procedure'
}

export function renderCoverageMarkdown (coverage) {
  const lines = []
  lines.push('# Defect coverage')
  lines.push('')
  lines.push('<!-- Generated by `npm run defects:generate`. Do not edit this file by hand. -->')
  lines.push('')
  lines.push('Generated from [`data/known-defects.json`](../data/known-defects.json). Machine-readable form:')
  lines.push('[`data/defect-coverage.json`](../data/defect-coverage.json).')
  lines.push('')
  lines.push('> Coverage counts **declared defects**, not WCAG success criteria achieved. ACT rule coverage is')
  lines.push('> not WCAG coverage, and a clean automated scan is not a conformance claim.')
  lines.push('')
  lines.push('## Totals')
  lines.push('')
  lines.push('| Measure | Value |')
  lines.push('| :--- | ---: |')
  for (const [key, value] of Object.entries(coverage.totals)) {
    lines.push(`| ${escapeMarkdown(TOTAL_LABELS[key] || key)} | ${value} |`)
  }
  lines.push('')
  table(lines, 'Defects by service', coverage.byService, 'Service')
  table(lines, 'Defects by category', coverage.byCategory, 'Category')
  table(lines, 'Defects by classification', coverage.byClassification, 'Classification')
  table(lines, 'Defects by review lifecycle', coverage.byReviewLifecycle, 'Lifecycle')
  table(lines, 'Defects by affected capability', coverage.byCapability, 'Capability')
  table(lines, 'Defects by expected detection method', coverage.byDetectionMethod, 'Detection method')
  table(lines, 'Defects by WCAG criterion', coverage.byWcagCriterion, 'Criterion')
  table(lines, 'WCAG mapping status', coverage.byWcagStatus, 'Status')
  table(lines, 'Defects by ACT rule', coverage.byActRule, 'ACT rule')
  table(lines, 'Defects by source framework', coverage.byFramework, 'Framework')
  table(lines, 'Interaction dependence', coverage.byInteraction, 'Interaction')
  table(lines, 'Comparison controls', coverage.byControl, 'Control coverage')

  lines.push('## Review dimensions')
  lines.push('')
  lines.push('| Dimension | Status | Defects |')
  lines.push('| :--- | :--- | ---: |')
  for (const [dimension, counts] of Object.entries(coverage.reviewDimensions)) {
    for (const [status, value] of Object.entries(counts)) {
      lines.push(`| ${escapeMarkdown(dimension)} | ${escapeMarkdown(status)} | ${value} |`)
    }
  }
  lines.push('')
  lines.push('## Assistive-technology coverage')
  lines.push('')
  lines.push(`Recorded procedures: **${coverage.assistiveTechnology.tests}** across **${coverage.assistiveTechnology.defects}** defects.`)
  lines.push('')
  if (Object.keys(coverage.assistiveTechnology.byStatus).length > 0) {
    lines.push('| Status | Count |')
    lines.push('| :--- | ---: |')
    for (const [status, value] of Object.entries(coverage.assistiveTechnology.byStatus)) {
      lines.push(`| ${escapeMarkdown(status)} | ${value} |`)
    }
    lines.push('')
  }
  if (Object.keys(coverage.assistiveTechnology.byEnvironment).length > 0) {
    lines.push('| Environment | Procedures |')
    lines.push('| :--- | ---: |')
    for (const [environment, value] of Object.entries(coverage.assistiveTechnology.byEnvironment)) {
      lines.push(`| ${escapeMarkdown(environment)} | ${value} |`)
    }
    lines.push('')
  }
  lines.push('No screen-reader output is recorded as observed until a person has run the procedure.')
  lines.push('')

  return `${lines.join('\n').replace(/\n+$/, '')}\n`
}

export function renderManifest (registry, { siteUrl = normalizeSiteUrl() } = {}) {
  return `${JSON.stringify({
    schemaVersion: 'known-defects-published/1',
    registryVersion: registry.schemaVersion,
    siteUrl,
    description: registry.description,
    sources: registry.sources,
    counts: registry.counts,
    defects: registry.defects
  }, null, 2)}\n`
}

function optionList (values, label) {
  return `<option value="">All ${escapeHtml(label)}</option>` +
    values.map((value) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join('')
}

// What each service is for, shown in the catalogue's "At a glance" table. See
// "Why the counts are uneven" in docs/DEFECT-DATA.md.
const SERVICE_INFO = {
  goose: { icon: 'bird', purpose: 'The training exercise: the original 19 issues and the Easter eggs.' },
  lab: { icon: 'flask', purpose: 'Controlled fixtures, each with one target and one rule question.' },
  kestrel: { icon: 'bird', purpose: 'Composite widgets and multi-step journeys.' },
  paca: { icon: 'paw', purpose: 'The journey in Web Components, kept almost clean for comparison.' },
  hedgehog: { icon: 'paw', purpose: 'The journey in React, kept almost clean for comparison.' },
  wombat: { icon: 'paw', purpose: 'The journey in Vue, kept almost clean for comparison.' },
  explore: { icon: 'flask', purpose: 'The wildlife data service and its controlled visualisation experiments.' }
}

const CAPABILITY_INFO = {
  'screen-reader': { icon: 'speaker', label: 'Screen reader' },
  braille: { icon: 'braille', label: 'Braille' },
  cognitive: { icon: 'bulb', label: 'Cognitive' },
  'low-vision': { icon: 'eye', label: 'Low vision' },
  'screen-magnification': { icon: 'magnifier', label: 'Magnification' },
  'keyboard-only': { icon: 'keyboard', label: 'Keyboard' },
  'switch-control': { icon: 'switch', label: 'Switch access' },
  'voice-control': { icon: 'mic', label: 'Voice control' },
  'pointer-precision': { icon: 'pointer', label: 'Pointer precision' },
  'reduced-motion': { icon: 'motion', label: 'Motion sensitivity' },
  'colour-scheme': { icon: 'contrast', label: 'Colour scheme' },
  'forced-colours': { icon: 'contrast', label: 'Forced colours' },
  'increased-text-spacing': { icon: 'spacing', label: 'Text spacing' },
  'deaf-or-hard-of-hearing': { icon: 'captions', label: 'Deaf or hard of hearing' }
}

// The statuses that claim a failure, as on the answer sheet.
const FAILING_WCAG_STATUSES = new Set(['claimed', 'candidate', 'confirmed'])

// Decorative icons, defined once per page and drawn in currentColor so they
// follow forced colours. Each one sits beside visible text.
const ICONS = {
  bird: '<path d="M2 13l7-2 3-5 2 5 8-2-5 5c-4 4-9 4-13 1z" fill="currentColor"/>',
  paw: '<g fill="currentColor"><ellipse cx="12" cy="16" rx="4.5" ry="3.5"/><circle cx="5.5" cy="10" r="2"/><circle cx="9.5" cy="6" r="2"/><circle cx="14.5" cy="6" r="2"/><circle cx="18.5" cy="10" r="2"/></g>',
  flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/>',
  speaker: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>',
  braille: '<g fill="currentColor" stroke="none"><circle cx="8" cy="5" r="2"/><circle cx="16" cy="5" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="8" cy="19" r="2"/><circle cx="16" cy="19" r="2"/></g>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c1 1 1.5 2 1.5 3.5h5c0-1.5.5-2.5 1.5-3.5A6 6 0 0 0 12 3z"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  magnifier: '<circle cx="10" cy="10" r="6"/><path d="M15 15l6 6"/>',
  keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h1M10 10h1M14 10h1M18 10h1M7 14h10"/>',
  switch: '<rect x="2" y="7" width="20" height="10" rx="5"/><circle cx="16" cy="12" r="3" fill="currentColor"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/>',
  pointer: '<path d="M5 3l14 8-6 2-2 6z"/>',
  motion: '<path d="M3 8c3-3 6 3 9 0s6 3 9 0M3 16c3-3 6 3 9 0s6 3 9 0"/>',
  contrast: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',
  spacing: '<path d="M3 12h18M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
  captions: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 11h5M13 11h5M6 15h8"/>',
  dot: '<circle cx="12" cy="12" r="4" fill="currentColor"/>'
}

function iconSprite () {
  const symbols = Object.entries(ICONS)
    .map(([name, shape]) => `<symbol id="icon-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${shape}</symbol>`)
    .join('')
  return `<svg class="icon-sprite" aria-hidden="true" focusable="false" width="0" height="0">${symbols}</svg>`
}

function icon (name) {
  return `<svg class="badge-icon" aria-hidden="true" focusable="false"><use href="#icon-${ICONS[name] ? name : 'dot'}"></use></svg>`
}

function capabilityInfo (capability) {
  return CAPABILITY_INFO[capability] ||
    { icon: 'dot', label: capability.charAt(0).toUpperCase() + capability.slice(1).replace(/-/g, ' ') }
}

function serviceInfo (service) {
  return SERVICE_INFO[service] || { icon: 'dot', purpose: 'No description recorded.' }
}

function badges (defect) {
  const failing = defect.wcag.filter((mapping) => FAILING_WCAG_STATUSES.has(mapping.status))
  const wcag = failing.length > 0
    ? `<li class="badge badge--wcag">WCAG ${failing.map((mapping) => escapeHtml(mapping.criterion)).join(', ')}</li>`
    : `<li class="badge badge--wcag badge--quiet">${defect.wcag.length > 0 ? 'No WCAG failure claimed' : 'No WCAG mapping'}</li>`
  const people = defect.affectedCapabilities.map((capability) => {
    const info = capabilityInfo(capability)
    return `<li class="badge">${icon(info.icon)}${escapeHtml(info.label)}</li>`
  }).join('')
  return `<ul class="badges">
    <li class="badge badge--service">${icon(serviceInfo(defect.service).icon)}${escapeHtml(defect.service)}</li>
    ${wcag}${people}
  </ul>`
}

function bar (count, largest) {
  const share = largest === 0 ? 0 : Math.round((count / largest) * 100)
  return `<span class="bar" aria-hidden="true"><span class="bar-fill" style="width: ${share}%"></span></span>`
}

function glance (registry, services) {
  const total = registry.defects.length
  const byService = services
    .map((service) => [service, registry.defects.filter((defect) => defect.service === service).length])
    .sort((first, second) => second[1] - first[1] || first[0].localeCompare(second[0]))
  const largestService = Math.max(...byService.map(([, count]) => count))

  const capabilityCounts = new Map()
  for (const defect of registry.defects) {
    for (const capability of defect.affectedCapabilities) {
      capabilityCounts.set(capability, (capabilityCounts.get(capability) || 0) + 1)
    }
  }
  const byCapability = [...capabilityCounts]
    .sort((first, second) => second[1] - first[1] || first[0].localeCompare(second[0]))
  const largestCapability = Math.max(...byCapability.map(([, count]) => count))

  return `<section class="glance" aria-labelledby="glance-heading">
      <h2 id="glance-heading">At a glance</h2>
      <p>The ${total} defects are grouped by service below. The services have different jobs, so their counts differ on purpose. The React, Vue and Web Components versions of the journey are kept almost clean, so that a tool can be compared across them.</p>
      <table class="glance-table" id="glance-services">
        <caption>Defects by service</caption>
        <thead><tr><th scope="col">Service</th><th scope="col">Purpose</th><th scope="col" class="numeric">Count</th></tr></thead>
        <tbody>
          ${byService.map(([service, count]) => `<tr><th scope="row"><a class="glance-label" href="#service-${escapeHtml(service)}">${icon(serviceInfo(service).icon)}${escapeHtml(service)}</a></th><td class="glance-purpose">${escapeHtml(serviceInfo(service).purpose)}</td><td class="numeric">${count}${bar(count, largestService)}</td></tr>`).join('\n          ')}
        </tbody>
        <tfoot><tr><th scope="row">Total</th><td></td><td class="numeric">${total}</td></tr></tfoot>
      </table>
      <table class="glance-table" id="glance-people">
        <caption>Who is affected</caption>
        <thead><tr><th scope="col">People who use or have</th><th scope="col" class="numeric">Count</th></tr></thead>
        <tbody>
          ${byCapability.map(([capability, count]) => `<tr><th scope="row"><span class="glance-label">${icon(capabilityInfo(capability).icon)}${escapeHtml(capabilityInfo(capability).label)}</span></th><td class="numeric">${count}${bar(count, largestCapability)}</td></tr>`).join('\n          ')}
        </tbody>
      </table>
      <p>A defect can affect several groups of people, so this table adds up to more than ${total}. Each entry below starts with badges for its service, the WCAG success criteria it fails, and the people it affects.</p>
    </section>`
}

function card (defect, base) {
  const url = `${base}${defect.url}`
  const answerKey = answerKeyNumber(defect)
  const fingerprint = defect.fingerprint
  const controls = defect.controlFixtureId
    ? `<a href="#defect-${escapeHtml(defect.controlFixtureId)}">${escapeHtml(defect.controlFixtureId)}</a>`
    : (defect.relatedElements.filter((element) => element.purpose === 'comparison-control')
        .map((element) => escapeHtml(element.css || element.role || element.note || 'control'))
        .join(', ') || 'None recorded')
  const interaction = defect.interactionSteps.length > 0
    ? defect.interactionSteps.map((step) => `${step.action}${step.selector ? ` ${step.selector}` : ''}`).join('; ')
    : 'None'

  return `<article class="catalogue-card" id="defect-${escapeHtml(defect.id)}" data-service="${escapeHtml(defect.service)}" data-category="${escapeHtml(defect.category)}" data-classification="${escapeHtml(defect.classification)}" data-lifecycle="${escapeHtml(defect.reviewStatus.lifecycle)}" data-capability="${escapeHtml(defect.affectedCapabilities.join(' '))}" data-detection="${escapeHtml(defect.detection.expectedMethods.join(' '))}" data-wcag="${escapeHtml(defect.wcag.map((mapping) => mapping.criterion).join(' '))}" data-act="${escapeHtml(defect.actRules.map((mapping) => mapping.ruleId).join(' '))}" data-answer-key="${answerKey ?? ''}" data-fingerprint="${escapeHtml(fingerprint?.displayId || '')}" data-interaction="${defect.interactionSteps.length > 0 ? 'required' : 'none'}">
  <div class="card-head">
    <h3 id="${escapeHtml(defect.id)}">${escapeHtml(defect.title)} <span class="defect-id">${escapeHtml(defect.id)}</span></h3>
    ${badges(defect)}
  </div>
  <p class="catalogue-description">${escapeHtml(defect.description)}</p>
  <dl class="catalogue-meta">
    <dt>Page</dt><dd><a href="${escapeHtml(url)}">${escapeHtml(defect.url)}</a></dd>
    <dt>Component</dt><dd>${escapeHtml(defect.component || 'Not recorded')}</dd>
    <dt>Fingerprint</dt><dd>${fingerprint ? `<code>${escapeHtml(fingerprint.displayId)}</code><br><span class="defect-id">${escapeHtml(fingerprint.value)}</span>` : 'Not recorded'}</dd>
    <dt>Pattern fingerprint</dt><dd>${fingerprint ? `<code>${escapeHtml(fingerprint.pattern.displayId)}</code><br><span class="defect-id">${escapeHtml(fingerprint.pattern.value)}</span>` : 'Not recorded'}</dd>
    <dt>Answer key</dt><dd>${answerKey === null ? 'Laboratory or service fixture' : `Exercise answer-key item ${answerKey}`}</dd>
    <dt>Category</dt><dd>${escapeHtml(defect.category)}</dd>
    <dt>Classification</dt><dd>${escapeHtml(defect.classification)}</dd>
    <dt>WCAG</dt><dd>${defect.wcag.length === 0 ? 'No mapping recorded' : defect.wcag.map((mapping) => `${escapeHtml(mapping.criterion)} (${escapeHtml(mapping.status)})`).join(', ')}</dd>
    <dt>ACT rules</dt><dd>${defect.actRules.length === 0 ? 'Not an ACT case' : defect.actRules.map((mapping) => `${escapeHtml(mapping.ruleId)} (${escapeHtml(mapping.status)})`).join(', ')}</dd>
    <dt>Locators</dt><dd><ul class="locators">${defect.locators.map((locator) => `<li>${escapeHtml(locatorLabel(locator))}</li>`).join('')}</ul></dd>
    <dt>Interaction</dt><dd>${escapeHtml(interaction)}</dd>
    <dt>Expected</dt><dd>${escapeHtml(defect.expectedBehaviour)}</dd>
    <dt>Actual</dt><dd>${escapeHtml(defect.actualBehaviour)}</dd>
    <dt>User impact</dt><dd>${escapeHtml(defect.userImpact)}</dd>
    <dt>Affects</dt><dd>${escapeHtml(defect.affectedCapabilities.join(', ') || 'Not recorded')}</dd>
    <dt>Detection</dt><dd>${escapeHtml(defect.detection.expectedMethods.join(', ') || 'Not recorded')}${defect.detection.observed.length > 0 ? `<br>Observed: ${escapeHtml(defect.detection.observed.map((observation) => `${observation.engine} ${observation.engineVersion || ''} ${observation.result}${observation.ruleId ? ` (${observation.ruleId})` : ''} on ${observation.date}`).join('; '))}` : ''}</dd>
    <dt>Manual test</dt><dd>${escapeHtml(defect.manualTests.join(' ') || 'Not recorded')}</dd>
    <dt>Review</dt><dd>${escapeHtml(reviewLabel(defect.reviewStatus))}</dd>
    <dt>Comparison control</dt><dd>${controls}</dd>
    <dt>Evidence</dt><dd>${escapeHtml([...defect.evidence.assertions, ...defect.evidence.tests].join(' ') || 'Not recorded')}</dd>
  </dl>
</article>`
}

const CATEGORY_LABELS = {
  'accessible-name': 'Accessible names and descriptions',
  'image-alternative': 'Images and alternative text',
  'aria-validity': 'ARIA validity',
  'focus-management': 'Focus management',
  'dynamic-content': 'Dynamic content and status messages',
  'forms': 'Forms and error recovery',
  'keyboard': 'Keyboard interaction',
  'structure': 'Structure and reading order',
  'page-title': 'Page titles',
  'colour': 'Colour and contrast',
  'typography': 'Typography and text spacing',
  'images': 'Images and alternative text',
  'motion': 'Motion and animation',
  'navigation': 'Navigation',
  'content': 'Content and labels',
  'focus-order': 'Focus order',
  'focus-visible': 'Focus visibility',
  'aria-state': 'ARIA state'
}

export function renderCatalogue (registry, { base = normalizeBase(), siteUrl = normalizeSiteUrl() } = {}) {
  const categories = [...new Set(registry.defects.map((defect) => defect.category))].sort()
  const services = [...new Set(registry.defects.map((defect) => defect.service))].sort()
  const classifications = [...new Set(registry.defects.map((defect) => defect.classification))].sort()
  const lifecycles = [...new Set(registry.defects.map((defect) => defect.reviewStatus.lifecycle))].sort()
  const capabilities = [...new Set(registry.defects.flatMap((defect) => defect.affectedCapabilities))].sort()
  const detection = [...new Set(registry.defects.flatMap((defect) => defect.detection.expectedMethods))].sort()
  const criteria = [...new Set(registry.defects.flatMap((defect) => defect.wcag.map((mapping) => mapping.criterion)))]
    .sort((first, second) => first.localeCompare(second, 'en', { numeric: true }))
  const rules = [...new Set(registry.defects.flatMap((defect) => defect.actRules.map((mapping) => mapping.ruleId)))].sort()

  const sections = services.map((service) => {
    const group = registry.defects.filter((defect) => defect.service === service).sort(compareDefects)
    return `<section aria-labelledby="service-${escapeHtml(service)}">
  <h2 id="service-${escapeHtml(service)}">${escapeHtml(service)} <span class="catalogue-count" data-total="${group.length}">(${group.length})</span></h2>
  ${group.map((defect) => card(defect, base)).join('\n  ')}
</section>`
  }).join('\n')

  const reviewed = registry.defects.filter((defect) => defect.reviewStatus.dimensions.independentReview === 'reviewed').length

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Known defect catalogue</title>
  <meta name="description" content="The answer-key catalogue of every declared accessibility defect, with locators, expected behaviour, detection notes and review status.">
  <link rel="stylesheet" href="${base}lab/lab-styles.css">
  <style>
    .catalogue-filters { display: grid; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); gap: 1rem; border: 2px solid #0b0c0c; padding: 1rem; margin: 1.5rem 0; }
    .catalogue-filters label { display: block; font-weight: 600; margin-bottom: 0.25rem; }
    .catalogue-filters select { width: 100%; padding: 0.4rem; border: 2px solid #0b0c0c; background: #fff; }
    .catalogue-filters .filter-actions { align-self: end; }
    .catalogue-card { border: 2px solid #0b0c0c; padding: 1rem; margin: 1rem 0 2rem; background: #fff; }
    .catalogue-card h3 { margin-top: 0; }
    .defect-id { display: block; font-size: 0.9375rem; font-weight: 400; color: #3f4245; overflow-wrap: anywhere; }
    .catalogue-description { max-width: 48rem; }
    .catalogue-meta { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: 0.35rem 1rem; }
    .catalogue-meta dt { font-weight: 600; }
    .catalogue-meta dd { margin: 0; min-width: 0; overflow-wrap: anywhere; }
    .locators { margin: 0; padding-left: 1.25rem; }
    .catalogue-count { font-weight: 400; }
    .icon-sprite { position: absolute; width: 0; height: 0; overflow: hidden; }
    .card-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: 0.5rem 1rem; margin-bottom: 0.75rem; }
    .card-head h3 { flex: 1 1 18rem; margin: 0; }
    .badges { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 0.35rem; flex: 0 1 22rem; margin: 0; padding: 0; list-style: none; }
    .badge { display: inline-flex; align-items: center; gap: 0.3rem; padding: 0.15rem 0.55rem; border: 1px solid #0b0c0c; border-radius: 1rem; background: #fff; color: #0b0c0c; font-size: 0.875rem; line-height: 1.4; }
    .badge--service { background: #f3f2f1; }
    .badge--wcag { font-weight: 700; }
    .badge--quiet { font-weight: 400; border-style: dashed; }
    .badge-icon { flex: none; width: 1rem; height: 1rem; }
    .glance-table { border-collapse: collapse; margin: 1rem 0 1.5rem; width: 100%; max-width: 48rem; }
    .glance-table caption { text-align: left; font-weight: 700; font-size: 1.125rem; margin-bottom: 0.5rem; }
    .glance-table th, .glance-table td { border-bottom: 1px solid #b1b4b6; padding: 0.4rem 0.75rem 0.4rem 0; text-align: left; vertical-align: top; }
    .glance-label { display: inline-flex; align-items: center; gap: 0.35rem; }
    .glance-purpose { overflow-wrap: anywhere; }
    .glance-table th:last-child, .glance-table td:last-child { padding-right: 0; }
    .glance-table .numeric { text-align: right; white-space: nowrap; }
    .bar { display: inline-block; width: 6rem; height: 0.75rem; margin-left: 0.5rem; border: 1px solid #0b0c0c; vertical-align: middle; }
    .bar-fill { display: block; height: 100%; background: #1d70b8; }
    @media (max-width: 40rem) { .catalogue-meta { grid-template-columns: minmax(0, 1fr); } .catalogue-meta dt { margin-top: 0.5rem; } .badges { justify-content: flex-start; } .glance-table { font-size: 1rem; } .glance-table th, .glance-table td { padding-right: 0.5rem; } .glance-table .numeric { white-space: normal; } .bar { display: block; width: 3rem; margin: 0.25rem 0 0 auto; } }
    @media (forced-colors: active) { .bar-fill { background: CanvasText; } }
  </style>
</head>
<body>
  ${iconSprite()}
  <header>
    <nav aria-label="Site">
      <a href="${base}">Record a goose sighting</a>
      <a href="${base}lab/">Laboratory</a>
      <a href="${base}resources/">Resources</a>
      <a href="${base}controls/">Conforming controls</a>
    </nav>
  </header>
  <main>
    <h1>Known defect catalogue</h1>
    <p class="notice">This page is the answer key. It describes <strong>${registry.defects.length}</strong> declared defects and must not be supplied to a blind evaluation.</p>
    <p>Every entry is generated from <a href="${base}defects/manifest.json">the published manifest</a>, which is generated from the canonical registry. ${reviewed} of ${registry.defects.length} defects have an independent review recorded; the remainder carry hypotheses, not verified conformance findings.</p>
    <p>Patterns expected to conform, context-dependent candidates and comparison controls are listed separately in the <a href="${base}controls/">conforming controls catalogue</a>. They are not counted as defects.</p>

    ${glance(registry, services)}

    <h2 id="filters-heading">Find defects</h2>
    <form class="catalogue-filters" id="catalogue-filters" aria-labelledby="filters-heading">
      <div><label for="filter-service">Service</label><select id="filter-service" name="service">${optionList(services, 'services')}</select></div>
      <div><label for="filter-category">Category</label><select id="filter-category" name="category"><option value="">All categories</option>${categories.map((category) => `<option value="${escapeHtml(category)}">${escapeHtml(CATEGORY_LABELS[category] || category)}</option>`).join('')}</select></div>
      <div><label for="filter-classification">Classification</label><select id="filter-classification" name="classification">${optionList(classifications, 'classifications')}</select></div>
      <div><label for="filter-wcag">WCAG criterion</label><select id="filter-wcag" name="wcag">${optionList(criteria, 'criteria')}</select></div>
      <div><label for="filter-act">ACT rule</label><select id="filter-act" name="act">${optionList(rules, 'rules')}</select></div>
      <div><label for="filter-capability">Affected capability</label><select id="filter-capability" name="capability">${optionList(capabilities, 'capabilities')}</select></div>
      <div><label for="filter-detection">Detection method</label><select id="filter-detection" name="detection">${optionList(detection, 'methods')}</select></div>
      <div><label for="filter-lifecycle">Review status</label><select id="filter-lifecycle" name="lifecycle">${optionList(lifecycles, 'statuses')}</select></div>
      <div><label for="filter-interaction">Interaction</label><select id="filter-interaction" name="interaction"><option value="">Any interaction</option><option value="required">Action required</option><option value="none">No action</option></select></div>
      <div class="filter-actions"><button type="reset">Reset filters</button></div>
    </form>
    <p id="catalogue-result" role="status" aria-live="polite">Showing all ${registry.defects.length} defects.</p>
    <noscript><p>Filters require JavaScript. Every entry is listed below in full.</p></noscript>

    ${sections}

    <h2>Download the defect data</h2>
    <p>These links download the data files directly. Do not use “Save page as” on a GitHub file page: that saves GitHub’s HTML interface, not the JSON or CSV.</p>
    <ul>
      <li><a href="${base}defects/known-defects.csv" download>Download all defects (CSV, one header row and ${registry.defects.length} data rows)</a></li>
      <li><a href="${base}defects/known-defects.json" download>Download the complete registry (JSON)</a></li>
      <li><a href="${base}defects/known-defects.schema.json" download>Download the JSON Schema</a></li>
      <li><a href="${base}defects/manifest.json" download>Download the published manifest (JSON)</a></li>
    </ul>
    <p>See the <a href="https://github.com/mgifford/record-a-goose-sighting/blob/master/docs/DEFECT-DATA.md">defect data guide</a> for the JSON structure and the CSV columns.</p>

    <h3>Source and documentation</h3>
    <ul>
      <li><a href="https://github.com/mgifford/record-a-goose-sighting/blob/master/docs/KNOWN-DEFECTS.md">Generated Markdown answer key</a></li>
      <li><a href="https://github.com/mgifford/record-a-goose-sighting/blob/master/docs/DEFECT-COVERAGE.md">Coverage matrices</a></li>
      <li><a href="https://github.com/mgifford/record-a-goose-sighting/blob/master/data/known-defects.json">JSON source on GitHub</a> (HTML view, not a download)</li>
      <li><a href="https://github.com/mgifford/record-a-goose-sighting/blob/master/data/known-defects.csv">CSV source on GitHub</a> (HTML view, not a download)</li>
    </ul>
    <p>Page URLs are relative to <a href="${escapeHtml(siteUrl)}">${escapeHtml(siteUrl)}</a>.</p>
  </main>
  <footer><p>Part of the animal-reporting laboratory. MIT licensed.</p></footer>
  <script>
    const form = document.getElementById('catalogue-filters')
    const cards = Array.from(document.querySelectorAll('.catalogue-card'))
    const result = document.getElementById('catalogue-result')
    const fields = ['service', 'category', 'classification', 'wcag', 'act', 'capability', 'detection', 'lifecycle', 'interaction']

    const sections = Array.from(document.querySelectorAll('section[aria-labelledby^="service-"]'))

    function applyFilters () {
      const values = Object.fromEntries(fields.map((field) => [field, form.elements[field].value]))
      let visible = 0
      for (const card of cards) {
        const show = fields.every((field) => !values[field] || card.dataset[field].split(' ').includes(values[field]))
        card.hidden = !show
        if (show) visible += 1
      }
      for (const section of sections) {
        const shown = section.querySelectorAll('.catalogue-card:not([hidden])').length
        const count = section.querySelector('.catalogue-count')
        const total = Number(count.dataset.total)
        section.hidden = shown === 0
        count.textContent = shown === total ? '(' + total + ')' : '(' + shown + ' of ' + total + ' shown)'
      }
      result.textContent = visible === cards.length
        ? 'Showing all ' + cards.length + ' defects.'
        : 'Showing ' + visible + ' of ' + cards.length + ' defects.'
    }

    form.addEventListener('change', applyFilters)
    form.addEventListener('reset', () => requestAnimationFrame(applyFilters))
  </script>
</body>
</html>
`
}

export function renderAll (registry, coverage, options = {}) {
  return new Map([
    [REGISTRY_PATH, renderRegistryJson(registry)],
    [CSV_PATH, renderCsv(registry, options)],
    [COVERAGE_PATH, `${JSON.stringify(coverage, null, 2)}\n`],
    [MARKDOWN_PATH, renderMarkdown(registry, options)],
    [COVERAGE_MARKDOWN_PATH, renderCoverageMarkdown(coverage)]
  ])
}
