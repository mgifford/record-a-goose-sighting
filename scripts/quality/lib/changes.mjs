/**
 * Classify changed files into the impact categories used by CI.
 *
 * The classifier is intentionally conservative: if it cannot place a file, the
 * caller must take the full build-and-test path. A classification is a routing
 * hint, not evidence that a change is safe.
 */
import { execFileSync } from 'node:child_process'

import { isGeneratedDoc, isHandAuthoredDoc, isQualityConfig, normalizeRepoPath } from './docs.mjs'

const CATEGORY_KEYS = [
  'docs',
  'generatedDocs',
  'qualityConfig',
  'defectSources',
  'generatedData',
  'fingerprints',
  'renderer',
  'controls',
  'resources',
  'app',
  'templates',
  'styles',
  'tests',
  'scripts',
  'ci',
  'dependencies',
  'unknown'
]

function emptyResult () {
  const result = {
    files: [],
    conservative: false,
    docsOnly: false,
    docsChanged: false,
    needsBuild: false,
    needsBrowser: false,
    needsDefectSync: false
  }
  for (const key of CATEGORY_KEYS) result[key] = []
  return result
}

function add (result, key, file) {
  if (!result[key].includes(file)) result[key].push(file)
}

function classifyFile (result, file) {
  const normalized = normalizeRepoPath(file)
  const basename = normalized.split('/').pop() || ''

  if (normalized === 'package.json' || normalized === 'package-lock.json') {
    add(result, 'dependencies', normalized)
    return
  }

  if (normalized.startsWith('.github/')) {
    add(result, 'ci', normalized)
    return
  }

  if (isGeneratedDoc(normalized)) {
    add(result, 'generatedDocs', normalized)
    return
  }

  if (isQualityConfig(normalized)) {
    add(result, 'qualityConfig', normalized)
    return
  }

  if (isHandAuthoredDoc(normalized)) {
    add(result, 'docs', normalized)
    return
  }

  if (
    normalized.startsWith('data/defects/') ||
    normalized === 'data/defect-annotations.json' ||
    normalized === 'data/defect-patterns.json' ||
    normalized === 'docs/original-goose-issues.json' ||
    normalized === 'services/lab/fixtures.json' ||
    normalized.startsWith('services/lab/upstream/')
  ) {
    add(result, 'defectSources', normalized)
    if (normalized.endsWith('defect-patterns.json')) add(result, 'fingerprints', normalized)
    return
  }

  if (
    normalized.startsWith('data/controls/') ||
    normalized === 'data/known-controls.json' ||
    normalized === 'data/schemas/known-controls.schema.json' ||
    normalized === 'scripts/controls.mjs' ||
    normalized.startsWith('scripts/lib/controls/')
  ) {
    add(result, 'controls', normalized)
    return
  }

  if (normalized === 'data/resources.json') {
    add(result, 'resources', normalized)
    return
  }

  if (
    normalized === 'data/known-defects.json' ||
    normalized === 'data/known-defects.csv' ||
    normalized === 'data/defect-coverage.json' ||
    normalized.startsWith('data/schemas/')
  ) {
    add(result, 'generatedData', normalized)
    return
  }

  if (
    normalized === 'scripts/lib/defects/fingerprint.mjs' ||
    normalized === 'tests/fingerprint.spec.js' ||
    normalized === 'data/defect-patterns.json'
  ) {
    add(result, 'fingerprints', normalized)
    return
  }

  if (
    normalized === 'scripts/defects.mjs' ||
    normalized.startsWith('scripts/lib/defects/')
  ) {
    add(result, 'renderer', normalized)
    return
  }

  if (
    normalized.startsWith('app/views/') ||
    normalized.startsWith('docs/templates/') ||
    (/^services\/.+\.(html|njk)$/.test(normalized))
  ) {
    add(result, 'templates', normalized)
    return
  }

  if (
    normalized.startsWith('app/assets/sass/') ||
    /\.(css|scss|sass)$/.test(normalized)
  ) {
    add(result, 'styles', normalized)
    return
  }

  if (
    normalized.startsWith('app/') ||
    normalized.startsWith('services/') ||
    normalized === 'vite.config.mjs'
  ) {
    add(result, 'app', normalized)
    return
  }

  if (normalized.startsWith('tests/')) {
    add(result, 'tests', normalized)
    return
  }

  if (normalized.startsWith('scripts/')) {
    add(result, 'scripts', normalized)
    return
  }

  if (basename.endsWith('.md')) {
    add(result, 'docs', normalized)
    return
  }

  add(result, 'unknown', normalized)
}

export function classifyChangedFiles (files) {
  const result = emptyResult()

  if (!Array.isArray(files) || files.length === 0) {
    result.conservative = true
    result.needsBuild = true
    result.needsBrowser = true
    return result
  }

  result.files = [...new Set(files.map(normalizeRepoPath).filter(Boolean))].sort()
  for (const file of result.files) classifyFile(result, file)

  const buildCategories = [
    'defectSources',
    'generatedData',
    'fingerprints',
    'renderer',
    'controls',
    'resources',
    'app',
    'templates',
    'styles',
    'tests',
    'scripts',
    'ci',
    'dependencies',
    'unknown'
  ]

  const hasBuildImpact = buildCategories.some((key) => result[key].length > 0)
  const hasNonBuildContent = result.docs.length > 0 ||
    result.qualityConfig.length > 0 ||
    result.generatedDocs.length > 0

  result.docsChanged = result.docs.length > 0
  result.docsOnly = !hasBuildImpact && hasNonBuildContent
  result.needsBuild = hasBuildImpact
  result.needsBrowser = hasBuildImpact
  result.needsDefectSync = [
    'defectSources',
    'generatedData',
    'fingerprints',
    'renderer',
    'controls',
    'generatedDocs'
  ].some((key) => result[key].length > 0)
  result.conservative = result.unknown.length > 0

  if (result.conservative) {
    result.needsBuild = true
    result.needsBrowser = true
    result.docsOnly = false
  }

  return result
}

export function getChangedFiles (base) {
  if (!base) return null

  try {
    const mergeBase = execFileSync('git', ['merge-base', base, 'HEAD'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    }).trim()

    const committed = execFileSync('git', ['diff', '--name-only', '--diff-filter=ACMR', mergeBase, 'HEAD'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    })

    const unstaged = execFileSync('git', ['diff', '--name-only', '--diff-filter=ACMR'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    })

    const staged = execFileSync('git', ['diff', '--cached', '--name-only', '--diff-filter=ACMR'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    })

    const untracked = execFileSync('git', ['ls-files', '--others', '--exclude-standard'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    })

    return [...new Set(`${committed}\n${unstaged}\n${staged}\n${untracked}`
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean))]
  } catch {
    return null
  }
}

export function toGitHubOutput (result) {
  return [
    `docs_only=${result.docsOnly}`,
    `docs_changed=${result.docsChanged}`,
    `needs_build=${result.needsBuild}`,
    `needs_browser=${result.needsBrowser}`,
    `needs_defect_sync=${result.needsDefectSync}`,
    `conservative=${result.conservative}`
  ].join('\n')
}
