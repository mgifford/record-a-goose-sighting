import assert from 'node:assert/strict'
import test from 'node:test'

import {
  classifyChangedFiles,
  toGitHubOutput
} from '../../scripts/quality/lib/changes.mjs'

test('documentation-only changes do not require the browser suite', () => {
  const result = classifyChangedFiles([
    'README.md',
    'docs/LEARNINGS.md',
    'docs/README.md',
    'AGENTS.md'
  ])

  assert.equal(result.docsOnly, true)
  assert.equal(result.docsChanged, true)
  assert.equal(result.needsBuild, false)
  assert.equal(result.needsBrowser, false)
  assert.equal(result.needsDefectSync, false)
  assert.equal(result.conservative, false)
  assert.deepEqual(result.docs.sort(), [
    'AGENTS.md',
    'README.md',
    'docs/LEARNINGS.md',
    'docs/README.md'
  ])
})

test('quality configuration changes are documentation-only', () => {
  const result = classifyChangedFiles([
    'cspell.json',
    'scripts/quality/cli.mjs',
    'tests/quality/spelling.test.mjs'
  ])

  assert.equal(result.docsOnly, true)
  assert.equal(result.needsBuild, false)
  assert.equal(result.needsBrowser, false)
  assert.equal(result.qualityConfig.length, 3)
})

test('application and shared template changes require build and browser tests', () => {
  const result = classifyChangedFiles([
    'app/views/index.html',
    'services/lab/index.html',
    'vite.config.mjs'
  ])

  assert.equal(result.docsOnly, false)
  assert.equal(result.needsBuild, true)
  assert.equal(result.needsBrowser, true)
  assert.ok(result.templates.includes('app/views/index.html'))
  assert.ok(result.app.includes('vite.config.mjs'))
})

test('styling changes require build and browser tests', () => {
  const result = classifyChangedFiles(['app/assets/sass/unbranded.scss'])

  assert.equal(result.styles.length, 1)
  assert.equal(result.docsOnly, false)
  assert.equal(result.needsBuild, true)
  assert.equal(result.needsBrowser, true)
})

test('defect source changes require synchronization and preservation checks', () => {
  const result = classifyChangedFiles([
    'data/defects/status-message-not-announced.json',
    'services/lab/fixtures.json',
    'docs/original-goose-issues.json'
  ])

  assert.equal(result.docsOnly, false)
  assert.equal(result.needsBuild, true)
  assert.equal(result.needsBrowser, true)
  assert.equal(result.needsDefectSync, true)
  assert.equal(result.defectSources.length, 3)
})

test('generated output changes require synchronization checks', () => {
  const result = classifyChangedFiles([
    'data/known-defects.json',
    'data/known-defects.csv',
    'docs/KNOWN-DEFECTS.md'
  ])

  assert.equal(result.needsDefectSync, true)
  assert.ok(result.generatedData.includes('data/known-defects.json'))
  assert.ok(result.generatedDocs.includes('docs/KNOWN-DEFECTS.md'))
  assert.equal(result.docsOnly, false)
  assert.equal(result.needsBuild, true)
})

test('fingerprint implementation changes require the full verification path', () => {
  const result = classifyChangedFiles([
    'scripts/lib/defects/fingerprint.mjs',
    'tests/fingerprint.spec.js',
    'data/defect-patterns.json'
  ])

  assert.equal(result.needsBuild, true)
  assert.equal(result.needsBrowser, true)
  assert.equal(result.needsDefectSync, true)
  assert.equal(result.fingerprints.length, 3)
})

test('control and resource changes require the full path and control synchronization', () => {
  const control = classifyChangedFiles([
    'data/controls/resources-decorative-goose.json',
    'data/known-controls.json',
    'docs/KNOWN-CONTROLS.md'
  ])

  assert.equal(control.controls.length, 2)
  assert.equal(control.generatedDocs.includes('docs/KNOWN-CONTROLS.md'), true)
  assert.equal(control.needsBuild, true)
  assert.equal(control.needsBrowser, true)
  assert.equal(control.needsDefectSync, true)
  assert.equal(control.docsOnly, false)

  const resource = classifyChangedFiles(['data/resources.json'])
  assert.equal(resource.resources.length, 1)
  assert.equal(resource.needsBuild, true)
  assert.equal(resource.needsBrowser, true)
  assert.equal(resource.needsDefectSync, false)
  assert.equal(resource.docsOnly, false)
})

test('CI and dependency changes are conservative', () => {
  const ci = classifyChangedFiles(['.github/workflows/pages.yml'])
  assert.equal(ci.ci.length, 1)
  assert.equal(ci.needsBuild, true)
  assert.equal(ci.docsOnly, false)

  const dependency = classifyChangedFiles(['package.json'])
  assert.equal(dependency.dependencies.length, 1)
  assert.equal(dependency.needsBuild, true)
  assert.equal(dependency.docsOnly, false)
})

test('unknown files and failed detection take the conservative path', () => {
  const unknown = classifyChangedFiles(['mystery-binary.dat'])
  assert.equal(unknown.unknown.length, 1)
  assert.equal(unknown.conservative, true)
  assert.equal(unknown.docsOnly, false)
  assert.equal(unknown.needsBuild, true)
  assert.equal(unknown.needsBrowser, true)

  const empty = classifyChangedFiles([])
  assert.equal(empty.conservative, true)
  assert.equal(empty.needsBuild, true)
  assert.equal(empty.needsBrowser, true)

  const failed = classifyChangedFiles(null)
  assert.equal(failed.conservative, true)
  assert.equal(failed.docsOnly, false)
})

test('workflow outputs are boolean and safe to append', () => {
  const output = toGitHubOutput(classifyChangedFiles(['README.md']))
  assert.match(output, /^docs_only=true$/m)
  assert.match(output, /^needs_build=false$/m)
  assert.match(output, /^needs_browser=false$/m)
  assert.match(output, /^conservative=false$/m)
})
