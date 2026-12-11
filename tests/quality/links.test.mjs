import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import test from 'node:test'

import {
  checkDownloadContracts,
  findBrokenLocalAnchors,
  parseMarkdownLinks
} from '../../scripts/quality/lib/docs.mjs'
import {
  classifyLinkFailure,
  summarizeLycheeReport
} from '../../scripts/quality/lib/links.mjs'

const ROOT = path.resolve(import.meta.dirname, '../..')
const CLI = path.join(ROOT, 'scripts/quality/cli.mjs')
const FIXTURES = 'tests/quality/fixtures'

function runCli (args) {
  return spawnSync(process.execPath, [CLI, ...args], {
    cwd: ROOT,
    encoding: 'utf8'
  })
}

function hasLychee () {
  return spawnSync('lychee', ['--version'], { encoding: 'utf8' }).status === 0
}

test('permanent failures are classified as failures', () => {
  const internal = classifyLinkFailure({
    url: 'file:///tmp/missing.md',
    status: { text: 'File not found. Check if file exists and path is correct' }
  })
  assert.equal(internal.severity, 'fail')
  assert.equal(internal.category, 'broken-internal')

  for (const code of [404, 410]) {
    const result = classifyLinkFailure({
      url: 'https://example.com/gone',
      status: { text: `Rejected status code: ${code}` }
    })
    assert.equal(result.severity, 'fail')
    assert.equal(result.category, 'missing-external')
  }

  const clientError = classifyLinkFailure({
    url: 'https://example.com/teapot',
    status: { text: 'Rejected status code: 418' }
  })
  assert.equal(clientError.severity, 'fail')
  assert.equal(clientError.category, 'client-error')
})

test('restricted, rate-limited, transient, and unverified results are warnings', () => {
  const restricted = classifyLinkFailure({
    url: 'https://example.com/private',
    status: { text: 'Rejected status code: 403 Forbidden' }
  })
  assert.equal(restricted.severity, 'warn')
  assert.equal(restricted.category, 'restricted')

  const limited = classifyLinkFailure({
    url: 'https://example.com/many',
    status: { text: 'Rejected status code: 429 Too Many Requests' }
  })
  assert.equal(limited.severity, 'warn')
  assert.equal(limited.category, 'rate-limited')

  const transient = classifyLinkFailure({
    url: 'https://example.com/down',
    status: { text: 'Rejected status code: 503 Service Unavailable' }
  })
  assert.equal(transient.severity, 'warn')
  assert.equal(transient.category, 'transient')

  const timeout = classifyLinkFailure({
    url: 'https://example.com/slow',
    status: { text: 'Timeout' }
  })
  assert.equal(timeout.severity, 'warn')
  assert.equal(timeout.category, 'unverified')

  const network = classifyLinkFailure({
    url: 'https://example.com/tls',
    status: { text: 'Network error: received fatal alert: UnrecognisedName' }
  })
  assert.equal(network.severity, 'warn')
  assert.equal(network.category, 'unverified')
})

test('redirects are surfaced for review', () => {
  const report = {
    redirect_map: {
      'README.md': [{
        url: 'https://example.com/old',
        status: { text: 'Redirect to https://example.com/new' },
        span: { line: 4 }
      }]
    }
  }
  const { warnings, failures } = summarizeLycheeReport(report)
  assert.equal(failures.length, 0)
  assert.equal(warnings.length, 1)
  assert.equal(warnings[0].category, 'redirect')
})

test('Markdown link parsing ignores code spans and fenced code', () => {
  const source = [
    '# Headings',
    '',
    '[one](./a.md)',
    '`[ignored](./b.md)`',
    '```',
    '[ignored](./c.md)',
    '```',
    '![alternative](./img.png)',
    '',
    '[label][ref]',
    '',
    '[ref]: ./target.md'
  ].join('\n')

  const links = parseMarkdownLinks(source)
  assert.deepEqual(links.map((link) => link.target), ['./a.md', './img.png', './target.md'])
  assert.equal(links[1].image, true)
  assert.equal(links[2].text, 'label')
})

test('local anchor resolution finds missing headings', () => {
  assert.deepEqual(findBrokenLocalAnchors(ROOT, [`${FIXTURES}/links-valid.md`]), [])

  const broken = findBrokenLocalAnchors(ROOT, [`${FIXTURES}/links-broken.md`])
  assert.equal(broken.length, 1)
  assert.match(broken[0].reason, /heading anchor not found/)
})

test('download contracts reject GitHub HTML views and accept direct data URLs', () => {
  const blob = checkDownloadContracts(ROOT, [`${FIXTURES}/download-github-blob.md`])
  assert.equal(blob.length, 1)
  assert.match(blob[0].reason, /GitHub HTML view/)

  const direct = checkDownloadContracts(ROOT, [`${FIXTURES}/download-direct.md`])
  assert.deepEqual(direct, [])
})

test('offline link check passes valid local links', { skip: !hasLychee() }, () => {
  const result = runCli(['links', '--offline', '--files', `${FIXTURES}/links-valid.md`])
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`)
  assert.equal(fs.existsSync(path.join(ROOT, 'test-results/quality/links.json')), true)
})

test('offline link check fails a missing local page', { skip: !hasLychee() }, () => {
  const result = runCli(['links', '--offline', '--files', `${FIXTURES}/links-broken.md`])
  assert.notEqual(result.status, 0)
  assert.match(`${result.stdout}\n${result.stderr}`, /broken-internal/)
})

test('offline link check enforces the download contract', { skip: !hasLychee() }, () => {
  const result = runCli(['links', '--offline', '--files', `${FIXTURES}/download-github-blob.md`])
  assert.notEqual(result.status, 0)
  assert.match(`${result.stdout}\n${result.stderr}`, /download-contract/)
})
