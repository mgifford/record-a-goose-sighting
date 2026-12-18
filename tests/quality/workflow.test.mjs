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

// Expands an npm script into the commands it runs, in order, following
// `npm run <name>` into the scripts it names.
function expandScript (name, seen = []) {
  assert.ok(!seen.includes(name), `${name} runs itself`)
  const script = PACKAGE.scripts[name]
  assert.equal(typeof script, 'string', `${name} is missing`)
  return script.split('&&').map((part) => part.trim()).flatMap((part) => {
    const nested = part.match(/^npm run ([\w:-]+)$/)
    return nested ? expandScript(nested[1], [...seen, name]) : [part]
  })
}

test('the build regenerates the registries before it builds the goose pages', () => {
  const steps = expandScript('build')
  const position = (pattern) => {
    const matches = steps.filter((step) => pattern.test(step))
    assert.equal(matches.length, 1, `the build should run ${pattern} once, not ${matches.length} times`)
    return steps.findIndex((step) => pattern.test(step))
  }

  const vite = position(/^vite build\b/)
  const defects = position(/^node scripts\/defects\.mjs generate$/)
  const controls = position(/^node scripts\/controls\.mjs generate$/)
  const goose = position(/^node scripts\/build\.mjs$/)
  const merge = position(/^node scripts\/merge-lab\.mjs$/)

  // Vite empties dist-lab/, where the generators publish the catalogues.
  assert.ok(vite < defects, 'the generators must run after Vite')
  // Comparison controls are derived from defect records.
  assert.ok(defects < controls, 'controls must be generated after defects')
  // The goose pages read both registries.
  assert.ok(controls < goose, 'the goose pages must be built after both registries')
  // The merge checks the goose output, so it comes last.
  assert.equal(merge, steps.length - 1, 'the merge must be the last step')
  assert.ok(goose < merge)
})
