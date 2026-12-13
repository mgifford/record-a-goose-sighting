/**
 * Builds the static version of the 'Record a goose sighting' exercise.
 *
 * The site is rendered from the existing Nunjucks templates at build time.
 * Nothing in the generated output needs a server: form answers are retained
 * in the browser with sessionStorage (see app/assets/javascripts/goose-session.js).
 *
 * Usage:
 *   node scripts/build.mjs
 *   SITE_BASE=/record-a-goose-sighting/ node scripts/build.mjs
 *   SITE_BASE=/ node scripts/build.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

import nunjucks from 'nunjucks'
import * as sass from 'sass'

import { loadResources } from './lib/resources.mjs'
import { measure } from './lib/readability.mjs'

const require = createRequire(import.meta.url)

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIST = path.join(ROOT, 'dist')
const CACHE = path.join(ROOT, '.cache')
const GOVUK_ROOT = path.join(ROOT, 'node_modules/govuk-frontend')

const pkg = require('../package.json')
const govukPkg = require('govuk-frontend/package.json')

/**
 * Normalise the deployment path so that both a repository subpath and a
 * domain root work. Always returns a value with a leading and trailing slash.
 */
function normalizeBase (value) {
  const trimmed = String(value || '/').trim()
  const inner = trimmed.replace(/^\/+|\/+$/g, '')

  if (inner === '') return '/'

  if (inner.includes('\\') || inner.split('/').includes('..')) {
    throw new Error(`SITE_BASE must be a simple path, received: ${value}`)
  }

  return `/${inner}/`
}

const baseUrl = normalizeBase(process.env.SITE_BASE || '/record-a-goose-sighting/')

function siteUrl (route = '') {
  return baseUrl + String(route).replace(/^\/+/, '')
}

/**
 * The Easter eggs are curated registry records from one tranche. The answer
 * sheet lists them from the registry, so a new egg cannot be declared without
 * appearing on it. See docs/EASTER-EGGS.md.
 */
const EASTER_EGG_TRANCHE = 'easter-eggs@'

const EASTER_EGG_PAGES = [
  ['steps/start/', 'Start page'],
  ['steps/geese-liked/', 'Do you like geese page'],
  ['steps/goose-type/', 'What type of goose did you see'],
  ['steps/date-saw-goose/', 'When did you see the goose'],
  ['steps/check-your-answers/', 'Check your answers'],
  ['steps/end/', 'End page'],
  ['steps/goose-facts/', 'Canada goose facts page (linked from the end page)'],
  ['steps/fan-club/', 'Fan club membership form (linked from the end page)'],
  ['steps/goose-video/', 'Hinterland film page (linked from the facts page)'],
  ['steps/goose-pond/', 'Goose pond page (linked from the end page)'],
  ['steps/sign-in/', 'Fan club sign-in page (linked from the fan club form)'],
  ['steps/goose-walk/', 'Goose walk booking page (linked from the end page)']
]

// The bonus pages are outside the original six-page journey.
const BONUS_PAGES = new Set([
  'steps/goose-facts/',
  'steps/fan-club/',
  'steps/goose-video/',
  'steps/goose-pond/',
  'steps/sign-in/',
  'steps/goose-walk/'
])

const CLASSIFICATION_LABELS = {
  'wcag-failure': 'WCAG failure',
  'candidate-wcag-failure': 'Candidate WCAG failure',
  'act-rule-failure': 'ACT rule failure',
  'best-practice': 'Best practice',
  'usability-concern': 'Usability concern',
  'interoperability-issue': 'Interoperability issue',
  disputed: 'Disputed',
  exploratory: 'Exploratory'
}

// Classifications that claim a WCAG failure. Every other egg is still a
// barrier for someone, which the answer sheet says.
const WCAG_FAILURE_CLASSIFICATIONS = new Set(['wcag-failure', 'candidate-wcag-failure', 'act-rule-failure'])

// Plain-language names for the registry's affectedCapabilities values.
const AFFECTED_PEOPLE = {
  'screen-reader': 'screen reader users',
  'keyboard-only': 'keyboard users',
  'switch-control': 'switch users',
  'voice-control': 'voice control users',
  'screen-magnification': 'screen magnifier users',
  braille: 'braille readers',
  'forced-colours': 'people who use forced colours',
  'increased-text-spacing': 'people who increase text spacing',
  'colour-scheme': 'people who change the colour scheme',
  'reduced-motion': 'people who are affected by motion',
  cognitive: 'people with cognitive or learning disabilities',
  'low-vision': 'people with low vision',
  'deaf-or-hard-of-hearing': 'Deaf and hard of hearing people',
  'pointer-precision': 'people with limited pointer precision'
}

function describeAffectedPeople (capabilities) {
  const names = capabilities.map((capability) => AFFECTED_PEOPLE[capability] || capability)
  if (names.length < 2) return names.join('')
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}

function describeAutomatedCheck (defect) {
  const observation = (defect.detection.observed || []).find((entry) => entry.engine === 'axe-core')
  if (!observation) return 'No automated observation is recorded.'

  const engine = `axe-core ${observation.engineVersion}`
  if (observation.result === 'detected') return `Reported by ${engine} (rule ${observation.ruleId}).`
  if (observation.result === 'inconclusive') {
    return `${engine} lists it as needing review (rule ${observation.ruleId}), not as a violation.`
  }
  return `Not reported by ${engine}.`
}

// WCAG mapping statuses that say a barrier fails, or may fail, a criterion.
const FAILING_WCAG_STATUSES = new Set(['claimed', 'candidate', 'confirmed'])

function describeCriterionStatus (mapping, defect, criterion) {
  if (criterion?.removedIn) {
    return FAILING_WCAG_STATUSES.has(mapping.status)
      ? 'fails the WCAG 2.0 and 2.1 wording; removed from WCAG 2.2'
      : 'related, not failed; removed from WCAG 2.2'
  }
  if (mapping.status === 'confirmed') return 'failure'
  if (FAILING_WCAG_STATUSES.has(mapping.status)) return 'candidate failure'
  if (mapping.status === 'informational' && defect.classification === 'exploratory') return 'specimen, not a real failure'
  if (mapping.status === 'best-practice') return 'best practice, not a failure'
  if (mapping.status === 'disputed') return 'disputed'
  return 'related, not failed'
}

/**
 * Lists every WCAG 2.2 success criterion (plus 4.1.1) with the goose
 * barriers that fail, or may fail, it, any declared specimen, and the
 * barriers whose mapping is disputed or related but not failed.
 */
/**
 * Passages for the reading-levels page, with their measured grades. The build
 * fails if a passage falls outside its target band, or if the grades do not
 * rise from one level to the next. See docs/READING-LEVELS.md.
 */
function readingLevelsContext () {
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/reading-levels.json'), 'utf8'))
  const problems = []
  let previous = -Infinity

  const levels = data.levels.map((level) => {
    const measures = measure(level.passage)
    const { min, below } = level.band
    if (measures.grade < min || (below !== null && measures.grade >= below)) {
      problems.push(`${level.id} measures grade ${measures.grade}, outside ${min} to ${below === null ? 'any' : `below ${below}`}`)
    }
    if (measures.grade <= previous) {
      problems.push(`${level.id} measures grade ${measures.grade}, not above the level before it`)
    }
    previous = measures.grade
    return {
      ...level,
      measures,
      gradeText: measures.grade.toFixed(1),
      wordsPerSentenceText: measures.wordsPerSentence.toFixed(1),
      bandText: below === null ? `${min} or more` : `${min} to below ${below}`
    }
  })

  if (problems.length > 0) {
    throw new Error(`Reading-level passages are out of band:\n- ${problems.join('\n- ')}`)
  }

  return {
    readingLevels: {
      topic: data.topic,
      points: data.points,
      levels,
      glossary: data.glossary
    }
  }
}

function wcagCoverageContext (registry, criteria) {
  const goose = registry.defects.filter((defect) => defect.service === 'goose')
  const covered = criteria.map((criterion) => {
    const mapped = (predicate) => goose
      .filter((defect) => defect.wcag.some((mapping) => mapping.criterion === criterion.id && predicate(mapping, defect)))
      .map((defect) => ({ id: defect.id, title: defect.title }))
      .sort((first, second) => first.title.localeCompare(second.title))

    return {
      ...criterion,
      failures: mapped((mapping) => FAILING_WCAG_STATUSES.has(mapping.status)),
      specimens: mapped((mapping, defect) => mapping.status === 'informational' && defect.classification === 'exploratory'),
      disputed: mapped((mapping) => mapping.status === 'disputed'),
      related: mapped((mapping, defect) => mapping.status === 'informational' && defect.classification !== 'exploratory')
    }
  })

  const principles = [...new Set(criteria.map((criterion) => criterion.principle))]
  return {
    wcagCriterionCount: criteria.length,
    wcagFailedCount: covered.filter((criterion) => criterion.failures.length > 0).length,
    wcagSpecimenOnly: covered.filter((criterion) => criterion.failures.length === 0 && criterion.specimens.length > 0),
    wcagUncovered: covered.filter((criterion) => criterion.failures.length === 0 && criterion.specimens.length === 0),
    wcagCoverage: principles.map((name, index) => ({
      name: `Principle ${index + 1}: ${name}`,
      criteria: covered.filter((criterion) => criterion.principle === name)
    }))
  }
}

function easterEggContext (registry, controlRegistry, criteria) {
  const criteriaById = Object.fromEntries(criteria.map((criterion) => [criterion.id, criterion]))
  const inTranche = (record) => String(record.introducedIn || '').startsWith(EASTER_EGG_TRANCHE)
  const pageLabels = Object.fromEntries(EASTER_EGG_PAGES)

  const eggs = registry.defects.filter(inTranche).map((defect) => ({
    id: defect.id,
    title: defect.title,
    url: defect.url,
    fingerprint: defect.fingerprint.displayId,
    whatHappens: defect.actualBehaviour,
    whyItMatters: defect.userImpact,
    classification: CLASSIFICATION_LABELS[defect.classification] || defect.classification,
    criteria: defect.wcag.map((mapping) => {
      const criterion = criteriaById[mapping.criterion]
      if (!criterion) throw new Error(`Easter egg ${defect.id} maps to an unknown success criterion: ${mapping.criterion}`)
      return {
        id: criterion.id,
        name: criterion.name,
        level: criterion.level,
        status: describeCriterionStatus(mapping, defect, criterion)
      }
    }),
    failsCriterion: defect.wcag.some((mapping) => FAILING_WCAG_STATUSES.has(mapping.status)),
    automated: describeAutomatedCheck(defect),
    affects: describeAffectedPeople(defect.affectedCapabilities),
    claimsWcagFailure: WCAG_FAILURE_CLASSIFICATIONS.has(defect.classification)
  }))

  const unknownPage = eggs.find((egg) => !pageLabels[egg.url])
  if (unknownPage) {
    throw new Error(`Easter egg ${unknownPage.id} is on a page the answer sheet does not list: ${unknownPage.url}`)
  }

  const groups = EASTER_EGG_PAGES
    .map(([url, label]) => ({
      url,
      label,
      eggs: eggs.filter((egg) => egg.url === url).sort((first, second) => first.id.localeCompare(second.id))
    }))
    .filter((group) => group.eggs.length > 0)

  const pageOrder = EASTER_EGG_PAGES.map(([url]) => url)
  const goodEggs = controlRegistry.controls
    .filter(inTranche)
    .sort((first, second) => (pageOrder.indexOf(first.url) - pageOrder.indexOf(second.url)) ||
      first.id.localeCompare(second.id))
    .map((control) => ({
      id: control.id,
      title: control.title,
      page: pageLabels[control.url] || control.url,
      description: control.description
    }))

  return {
    easterEggCount: eggs.length,
    easterEggNotWcagCount: eggs.filter((egg) => !egg.claimsWcagFailure).length,
    easterEggJourneyPageCount: groups.filter((group) => !BONUS_PAGES.has(group.url)).length,
    easterEggBonusPageCount: groups.filter((group) => BONUS_PAGES.has(group.url)).length,
    easterEggGroups: groups,
    goodEggs
  }
}

const PAGES = [
  'index',
  'resources',
  'blind-spots',
  'reading-levels',
  'steps/start',
  'steps/geese-liked',
  'steps/goose-type',
  'steps/date-saw-goose',
  'steps/check-your-answers',
  'steps/end',
  'steps/worksheet',
  'steps/answers',
  'steps/keyboard-practice',
  'steps/goose-facts',
  'steps/fan-club',
  'steps/goose-video',
  'steps/goose-pond',
  'steps/sign-in',
  'steps/goose-walk'
]

/**
 * Sass assets. The repository keeps GOV.UK Frontend 3 so that the intentional
 * accessibility problems are unchanged. `$govuk-assets-path` is injected here
 * because the stylesheet must work under a GitHub Pages subpath, where the
 * frontend's default `/assets/` URL would 404.
 */
function buildStyles () {
  fs.mkdirSync(CACHE, { recursive: true })
  const entry = path.join(CACHE, 'unbranded.build.scss')
  fs.writeFileSync(entry, [
    `$govuk-assets-path: "${siteUrl('public/')}";`,
    '@import "unbranded";',
    ''
  ].join('\n'))

  const result = sass.compile(entry, {
    loadPaths: [ROOT, path.join(ROOT, 'app/assets/sass')],
    style: 'expanded',
    quietDeps: true,
    silenceDeprecations: ['import']
  })

  const expectedSelectors = [
    '.goose-liked-hint',
    '.justified-text',
    '.link:focus',
    '.custom-list',
    '.govuk-panel--confirmation',
    '.app-banner--warning',
    '.goose-glyphs',
    '.goose-icon::before',
    '.app-why-we-ask',
    '.app-quiet-link',
    '.app-guide-link',
    '.app-tip-link',
    '.app-sticker:hover',
    '.app-whisper',
    '.app-parade',
    '.app-parade__geese',
    '.app-club-field.is-invalid',
    '.app-goose-menu',
    '.app-film__frame',
    '.app-pond-banner',
    '.app-pond-notices',
    '.app-challenge__tile',
    '.app-fact-tip'
  ]

  for (const selector of expectedSelectors) {
    if (!result.css.includes(selector)) {
      throw new Error(`Compiled stylesheet is missing required rule: ${selector}`)
    }
  }

  const destination = path.join(DIST, 'public/stylesheets/unbranded.css')
  fs.mkdirSync(path.dirname(destination), { recursive: true })
  fs.writeFileSync(destination, result.css)

  return { bytes: Buffer.byteLength(result.css), entry }
}

function copyDirectory (source, target, { overwrite = true } = {}) {
  if (!fs.existsSync(source)) {
    throw new Error(`Missing asset directory: ${source}`)
  }

  fs.mkdirSync(target, { recursive: true })

  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    if (entry.name === '.DS_Store') continue

    const from = path.join(source, entry.name)
    const to = path.join(target, entry.name)

    if (entry.isDirectory()) {
      copyDirectory(from, to, { overwrite })
      continue
    }

    if (!overwrite && fs.existsSync(to)) continue

    fs.copyFileSync(from, to)
  }
}

function copyAssets () {
  const assets = [
    [path.join(GOVUK_ROOT, 'govuk/assets/images'), path.join(DIST, 'public/images')],
    [path.join(ROOT, 'app/assets/images'), path.join(DIST, 'public/images')],
    [path.join(GOVUK_ROOT, 'govuk/assets/fonts'), path.join(DIST, 'public/fonts')],
    [path.join(ROOT, 'app/assets/fonts'), path.join(DIST, 'public/fonts')],
    [path.join(ROOT, 'app/assets/javascripts'), path.join(DIST, 'public/javascripts')],
    [path.join(ROOT, 'app/assets/media'), path.join(DIST, 'public/media')],
    // Markdown versions of some pages, served next to each page's index.html.
    [path.join(ROOT, 'app/alternates'), DIST]
  ]

  for (const [source, target] of assets) {
    copyDirectory(source, target)
  }

  const frontendScript = path.join(GOVUK_ROOT, 'govuk/all.js')
  const frontendTarget = path.join(DIST, 'public/javascripts/govuk-frontend.js')

  if (!fs.existsSync(frontendScript)) {
    throw new Error(`Missing GOV.UK Frontend script: ${frontendScript}`)
  }

  fs.copyFileSync(frontendScript, frontendTarget)

  return { frontendBrand: govukPkg.version }
}

function createEnvironment () {
  const loader = new nunjucks.FileSystemLoader([
    path.join(ROOT, 'app/views'),
    GOVUK_ROOT
  ], { noCache: true })

  const env = new nunjucks.Environment(loader, { autoescape: true })
  env.addGlobal('siteUrl', siteUrl)

  return env
}

function buildPages (env) {
  const resourceCatalogue = loadResources(ROOT)
  if (resourceCatalogue.errors.length > 0) {
    throw new Error(`Invalid resource catalogue:\n- ${resourceCatalogue.errors.join('\n- ')}`)
  }

  const inventory = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/original-goose-issues.json'), 'utf8'))
  const registry = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/known-defects.json'), 'utf8'))
  const controlRegistry = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/known-controls.json'), 'utf8'))
  const { criteria } = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/wcag-22-success-criteria.json'), 'utf8'))
  const fingerprints = Object.fromEntries(
    registry.defects.map((defect) => [defect.id, defect.fingerprint])
  )

  const context = {
    serviceName: 'Record a goose sighting',
    issues: inventory.issues,
    fingerprints,
    documentedTotal: inventory.counts.documentedTotal,
    automatedIssueCount: inventory.issues.filter((issue) => issue.detection?.automated?.detected).length,
    baseUrl,
    asset_path: siteUrl('public/'),
    featured: resourceCatalogue.featured,
    resources: resourceCatalogue.resources,
    resourcesByCategory: resourceCatalogue.resourcesByCategory,
    relatedProjects: resourceCatalogue.relatedProjects,
    ...easterEggContext(registry, controlRegistry, criteria),
    ...wcagCoverageContext(registry, criteria),
    ...readingLevelsContext(),
    releaseVersion: `v${pkg.version}`,
    useAutoStoreData: false,
    extensionConfig: {
      scripts: [],
      stylesheets: []
    }
  }

  const rendered = []

  for (const page of PAGES) {
    const template = `${page}.html`
    const output = page === 'index' ? 'index.html' : `${page}/index.html`
    const target = path.join(DIST, output)

    let html
    try {
      html = env.render(template, context)
    } catch (error) {
      throw new Error(`Failed to render ${template}: ${error.message}`)
    }

    const problems = []

    if (html.includes('{{') || html.includes('{%')) {
      problems.push('unrendered Nunjucks syntax')
    }

    const rootRelative = [...html.matchAll(/(?:href|src|action)="(\/(?!\/)[^"]*)"/g)]
      .map((match) => match[1])
      .filter((url) => !url.startsWith(baseUrl))

    if (rootRelative.length > 0) {
      problems.push(`root-relative URLs: ${[...new Set(rootRelative)].join(', ')}`)
    }

    if (problems.length > 0) {
      throw new Error(`Invalid output for ${template}: ${problems.join('; ')}`)
    }

    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(target, html, 'utf8')
    rendered.push({ page, target, bytes: Buffer.byteLength(html) })
  }

  return rendered
}

function validateExerciseMarkup () {
  const read = (page) => fs.readFileSync(
    path.join(DIST, page === 'index' ? 'index.html' : `${page}/index.html`),
    'utf8'
  )

  const expectations = [
    {
      page: 'steps/start',
      name: 'two first-level headings',
      test: (html) => (html.match(/<h1/g) || []).length === 2
    },
    {
      page: 'steps/geese-liked',
      name: 'empty page title',
      test: (html) => /<title>\s*<\/title>/.test(html)
    },
    {
      page: 'steps/geese-liked',
      name: 'Continue button removed from tab order',
      test: (html) => /<button class="govuk-button" tabindex="-1">/.test(html)
    },
    {
      page: 'steps/goose-type',
      name: 'focusable ghost goose',
      test: (html) => /<p class="govuk-visually-hidden" tabindex="0">Ghost goose<\/p>/.test(html)
    },
    {
      page: 'steps/goose-type',
      name: 'placeholder used as instruction',
      test: (html) => /placeholder="Black spur-winged goose"/.test(html)
    },
    {
      page: 'steps/end',
      name: 'animated GIF without alt text',
      test: (html) => /<img src="[^"]*goose-celebration\.gif"\s*\/?>/.test(html)
    },
    {
      page: 'steps/check-your-answers',
      name: 'incorrect hidden Change-link text',
      test: (html) => html.includes('biscuits') && html.includes('cake')
    }
  ]

  for (const expectation of expectations) {
    if (!expectation.test(read(expectation.page))) {
      throw new Error(`Intentional exercise defect missing: ${expectation.name} (${expectation.page})`)
    }
  }
}

function writeSupportFiles () {
  fs.writeFileSync(path.join(DIST, '.nojekyll'), '')
  fs.writeFileSync(path.join(DIST, 'robots.txt'), 'User-agent: *\nDisallow: /\n')

  const licence = path.join(ROOT, 'LICENCE.txt')
  if (fs.existsSync(licence)) {
    fs.copyFileSync(licence, path.join(DIST, 'LICENCE.txt'))
  }
}

function validateOutput () {
  const required = [
    'public/stylesheets/unbranded.css',
    'public/javascripts/application.js',
    'public/javascripts/goose-session.js',
    'public/javascripts/govuk-frontend.js',
    'public/images/favicon.ico',
    'public/images/apple-touch-icon.png',
    'public/images/canada-flag.svg',
    'public/images/canada-flag.png',
    'public/fonts/goose-glyphs.woff2',
    'public/javascripts/goose-parade.js',
    'public/images/parade-fox.svg',
    'public/images/parade-goose.svg',
    'public/javascripts/fan-club.js',
    'public/javascripts/goose-video.js',
    'public/javascripts/goose-pond.js',
    'public/javascripts/sign-in.js',
    'public/javascripts/goose-walk.js',
    'public/images/film-poster.svg',
    'public/media/honk.mp3',
    'public/media/honk-chorus.mp3',
    'public/media/goose-radio.mp3',
    'steps/start/index.md',
    'steps/check-your-answers/index.md',
    'steps/goose-facts/index.md',
    '.nojekyll'
  ]

  for (const file of required) {
    const full = path.join(DIST, file)
    if (!fs.existsSync(full)) {
      throw new Error(`Build output is missing a required file: ${file}`)
    }

    if (file !== '.nojekyll' && fs.statSync(full).size === 0) {
      throw new Error(`Build output contains an empty required file: ${file}`)
    }
  }

  if (!fs.existsSync(path.join(DIST, 'public/fonts'))) {
    throw new Error('Build output is missing GOV.UK Frontend fonts')
  }
}

function main () {
  fs.rmSync(DIST, { recursive: true, force: true })
  fs.mkdirSync(DIST, { recursive: true })

  const styles = buildStyles()
  copyAssets()
  const env = createEnvironment()
  const rendered = buildPages(env)

  if (rendered.length !== PAGES.length) {
    throw new Error(`Expected ${PAGES.length} pages, generated ${rendered.length}`)
  }

  validateExerciseMarkup()
  writeSupportFiles()
  validateOutput()

  console.log(`Static build complete: ${rendered.length} pages, ${styles.bytes} bytes of CSS`)
  console.log(`Base URL: ${baseUrl}`)
  console.log(`Output: ${path.relative(ROOT, DIST)}/`)
}

try {
  main()
} catch (error) {
  console.error(`\nBuild failed: ${error.message}\n`)
  process.exitCode = 1
}
