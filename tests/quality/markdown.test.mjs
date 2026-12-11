import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import test from 'node:test'

import {
  collectHandAuthoredDocs,
  GENERATED_DOCS,
  isGeneratedDoc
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

function hashFile (file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
}

test('markdown configuration targets structure, not cosmetic churn', () => {
  const source = fs.readFileSync(path.join(ROOT, '.markdownlint-cli2.jsonc'), 'utf8')
  const config = JSON.parse(source.replace(/\/\/.*$/gm, ''))

  assert.equal(config.config.MD013, false)
  assert.equal(config.config.MD060, false)
  assert.equal(config.config.MD040, true)
  assert.equal(config.config.MD046.style, 'fenced')
  assert.equal(config.config.MD048.style, 'backtick')

  for (const generated of GENERATED_DOCS) {
    assert.ok(config.ignores.includes(generated), `${generated} must be excluded`)
  }
})

test('valid Markdown passes the selected baseline', () => {
  const result = runCli(['markdown', '--files', path.join(FIXTURES, 'valid-markdown.md')])
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`)
})

test('invalid heading structure fails', () => {
  const result = runCli(['markdown', '--files', path.join(FIXTURES, 'invalid-markdown.md')])
  assert.notEqual(result.status, 0)
  assert.match(`${result.stdout}\n${result.stderr}`, /MD018/)
})

test('generated Markdown is excluded from hand-authored collection', () => {
  const docs = collectHandAuthoredDocs(ROOT)
  for (const generated of GENERATED_DOCS) {
    assert.equal(isGeneratedDoc(generated), true)
    assert.ok(!docs.includes(generated))
  }
})

test('linting does not modify generated documentation', () => {
  const before = new Map()
  for (const generated of GENERATED_DOCS) {
    before.set(generated, hashFile(path.join(ROOT, generated)))
  }

  const result = runCli(['markdown', '--all'])
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`)

  for (const [generated, digest] of before) {
    assert.equal(hashFile(path.join(ROOT, generated)), digest, `${generated} was modified`)
  }
})
