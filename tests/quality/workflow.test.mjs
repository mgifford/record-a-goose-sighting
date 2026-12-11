import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'

const ROOT = path.resolve(import.meta.dirname, '../..')
const WORKFLOW = fs.readFileSync(path.join(ROOT, '.github/workflows/pages.yml'), 'utf8')
const PACKAGE = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))

test('the workflow keeps least-privilege defaults and a separate deploy job', () => {
  assert.match(WORKFLOW, /permissions:\s*\n\s*contents: read/)
  assert.match(WORKFLOW, /deploy:\s*\n\s*name: Deploy/)
  assert.match(WORKFLOW, /needs: build/)
  assert.match(WORKFLOW, /pages: write/)
  assert.match(WORKFLOW, /id-token: write/)
  assert.doesNotMatch(WORKFLOW, /secrets\./)
})

test('the browser job still runs the full cross-browser suite', () => {
  assert.match(WORKFLOW, /BROWSERS: all/)
  assert.match(WORKFLOW, /npm run controls:check-sync/)
  assert.match(WORKFLOW, /chromium firefox webkit/)
  assert.match(WORKFLOW, /npm test/)
})

test('documentation-only pull requests can skip the browser job', () => {
  assert.match(WORKFLOW, /needs:\s*quality/)
  assert.match(WORKFLOW, /docs_only != 'true' \|\| github\.event_name != 'pull_request'/)
  assert.match(WORKFLOW, /node scripts\/quality\/cli\.mjs docs --changed/)
  assert.match(WORKFLOW, /node scripts\/quality\/cli\.mjs links --changed/)
})

test('the quality commands are available without duplicating existing scripts', () => {
  for (const script of [
    'quality:changed',
    'quality:spell',
    'quality:markdown',
    'quality:links',
    'quality:docs',
    'quality:test',
    'quality:check'
  ]) {
    assert.equal(typeof PACKAGE.scripts[script], 'string', `${script} is missing`)
  }

  assert.equal(PACKAGE.scripts['defects:check-sync'], 'node scripts/defects.mjs check-sync')
  assert.equal(PACKAGE.scripts['controls:check-sync'], 'node scripts/controls.mjs check-sync')
  assert.equal(PACKAGE.scripts.test, 'npm run build && playwright test')
})
