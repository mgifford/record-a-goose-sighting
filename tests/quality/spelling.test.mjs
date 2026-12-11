import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import test from 'node:test'

import {
  collectHandAuthoredDocs,
  isGeneratedDoc,
  isHistoricalDoc
} from '../../scripts/quality/lib/docs.mjs'

const ROOT = path.resolve(import.meta.dirname, '../..')
const CLI = path.join(ROOT, 'scripts/quality/cli.mjs')
const FIXTURES = path.join(ROOT, 'tests/quality/fixtures')

function runCli (args) {
  return spawnSync(process.execPath, [CLI, ...args], {
    cwd: ROOT,
    encoding: 'utf8'
  })
}

function runCspell (config, file) {
  return spawnSync(process.execPath, [
    path.join(ROOT, 'node_modules/cspell/bin.mjs'),
    '--no-progress',
    '--no-summary',
    '--config',
    path.join(ROOT, config),
    file
  ], {
    cwd: ROOT,
    encoding: 'utf8'
  })
}

test('project spelling configuration is explicit and Canadian', () => {
  const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'cspell.json'), 'utf8'))

  assert.equal(config.language, 'en-CA')
  assert.ok(config.import.includes('@cspell/dict-en-ca/cspell-ext.json'))
  assert.ok(config.dictionaries.includes('en-ca'))
  assert.ok(config.dictionaries.includes('project-words'))
  assert.ok(config.flagWords.includes('color'))
  assert.ok(config.flagWords.includes('behavior'))

  for (const required of [
    'node_modules/**',
    'dist/**',
    'package-lock.json',
    'docs/KNOWN-DEFECTS.md',
    'docs/DEFECT-COVERAGE.md',
    'docs/KNOWN-CONTROLS.md'
  ]) {
    assert.ok(config.ignorePaths.includes(required), `${required} must be excluded`)
  }
})

test('historical spelling configuration uses the British dictionary', () => {
  const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'cspell-upstream.json'), 'utf8'))

  assert.equal(config.language, 'en-GB')
  assert.ok(config.import.includes('@cspell/dict-en-gb-mit/cspell-ext.json'))
  assert.ok(config.dictionaries.includes('en-gb'))
  assert.equal(config.flagWords, undefined)
})

test('Canadian forms pass the project configuration', () => {
  const result = runCli(['spell', '--files', path.join(FIXTURES, 'canadian.md')])
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`)
})

test('a deliberate misspelling in project prose fails', () => {
  const result = runCli(['spell', '--files', path.join(FIXTURES, 'misspelled.md')])
  assert.notEqual(result.status, 0)
  assert.match(`${result.stdout}\n${result.stderr}`, /accesibility/)
})

test('common American spellings are flagged in project prose', () => {
  const result = runCli(['spell', '--files', path.join(FIXTURES, 'american.md')])
  assert.notEqual(result.status, 0)
  assert.match(`${result.stdout}\n${result.stderr}`, /Forbidden word \(color\)/)
  assert.match(`${result.stdout}\n${result.stderr}`, /Forbidden word \(behavior\)/)
})

test('historical British material is routed to the upstream configuration', () => {
  const historical = path.join(FIXTURES, 'historical/original-goose-quote.md')
  assert.equal(isHistoricalDoc(historical), true)

  const accepted = runCli(['spell', '--files', historical])
  assert.equal(accepted.status, 0, `${accepted.stdout}\n${accepted.stderr}`)

  const rejectedByProject = runCspell('cspell.json', historical)
  assert.notEqual(rejectedByProject.status, 0)
  assert.match(`${rejectedByProject.stdout}\n${rejectedByProject.stderr}`, /organisation|recognise/)
})

test('generated documentation is excluded from the hand-authored set', () => {
  assert.equal(isGeneratedDoc('docs/KNOWN-DEFECTS.md'), true)
  assert.equal(isGeneratedDoc('docs/DEFECT-COVERAGE.md'), true)

  const docs = collectHandAuthoredDocs(ROOT)
  assert.ok(docs.includes('docs/README.md'))
  assert.ok(!docs.includes('docs/KNOWN-DEFECTS.md'))
  assert.ok(!docs.includes('docs/DEFECT-COVERAGE.md'))
  assert.ok(!docs.some((file) => file.startsWith('tests/quality/fixtures/')))
})
