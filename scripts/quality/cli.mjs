#!/usr/bin/env node
/**
 * Documentation quality command line interface.
 *
 *   node scripts/quality/cli.mjs changes [--base <ref>] [--json] [--github-output]
 *   node scripts/quality/cli.mjs spell [--all|--changed|--base <ref>] [--files ...]
 *   node scripts/quality/cli.mjs markdown [...]
 *   node scripts/quality/cli.mjs links [...]
 *   node scripts/quality/cli.mjs docs [...]
 *   node scripts/quality/cli.mjs check [...]
 *
 * The default is `--all` for local runs. CI uses `--changed` so a pull request
 * does not re-audit unrelated prose. If change detection fails, the command
 * falls back to all files rather than skipping the check.
 */
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

import {
  checkDownloadContracts,
  collectHandAuthoredDocs,
  findBrokenLocalAnchors,
  isHandAuthoredDoc,
  isHistoricalDoc,
  normalizeRepoPath
} from './lib/docs.mjs'
import {
  classifyChangedFiles,
  getChangedFiles,
  toGitHubOutput
} from './lib/changes.mjs'
import {
  failedLinkCheck,
  formatLinkSummary,
  summarizeLycheeReport
} from './lib/links.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const CSPELL = path.join(ROOT, 'node_modules/cspell/bin.mjs')
const MARKDOWNLINT = path.join(ROOT, 'node_modules/markdownlint-cli2/markdownlint-cli2-bin.mjs')
const REPORT_DIRECTORY = path.join(ROOT, 'test-results/quality')
const REPORT_PATH = path.join(REPORT_DIRECTORY, 'links.json')

function parseArguments (argv) {
  const options = {
    command: null,
    all: false,
    changed: false,
    base: null,
    files: [],
    json: false,
    githubOutput: false,
    offline: false,
    failOnWarn: false,
    upstream: false
  }

  let index = 0
  while (index < argv.length) {
    const argument = argv[index]
    if (!argument.startsWith('--') && !options.command) {
      options.command = argument
      index += 1
      continue
    }

    switch (argument) {
      case '--all':
        options.all = true
        break
      case '--changed':
        options.changed = true
        break
      case '--base':
        options.base = argv[index + 1]
        index += 1
        break
      case '--files': {
        index += 1
        while (index < argv.length && !argv[index].startsWith('--')) {
          options.files.push(argv[index])
          index += 1
        }
        index -= 1
        break
      }
      case '--json':
        options.json = true
        break
      case '--github-output':
        options.githubOutput = true
        break
      case '--offline':
        options.offline = true
        break
      case '--fail-on-warn':
        options.failOnWarn = true
        break
      case '--upstream':
        options.upstream = true
        break
      default:
        throw new Error(`Unknown option: ${argument}`)
    }
    index += 1
  }

  return options
}

function run (command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: ROOT,
    stdio: options.capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
    encoding: 'utf8',
    maxBuffer: 100 * 1024 * 1024,
    env: process.env
  })
  return result
}

function resolveTargets (options) {
  if (options.files.length > 0) {
    return options.files.map((file) => {
      const absolute = path.isAbsolute(file) ? file : path.join(ROOT, file)
      return normalizeRepoPath(path.relative(ROOT, absolute))
    })
  }

  const useChanged = options.changed || Boolean(options.base) || Boolean(process.env.QUALITY_BASE_REF)
  if (useChanged) {
    const base = options.base || process.env.QUALITY_BASE_REF || 'origin/master'
    const changed = getChangedFiles(base)
    if (changed === null) {
      console.error(`Could not determine changes against ${base}; checking all hand-authored Markdown.`)
      return collectHandAuthoredDocs(ROOT)
    }
    return changed
      .map(normalizeRepoPath)
      .filter(isHandAuthoredDoc)
  }

  return collectHandAuthoredDocs(ROOT)
}

function targetSummary (files) {
  return files.length === 0
    ? 'No hand-authored Markdown matched; skipping.'
    : `${files.length} hand-authored Markdown file(s).`
}

function runSpell (files, options) {
  if (files.length === 0) {
    console.log('Spell check: no files matched; skipping.')
    return 0
  }

  const historical = options.upstream ? files : files.filter(isHistoricalDoc)
  const project = options.upstream ? [] : files.filter((file) => !isHistoricalDoc(file))
  let status = 0

  if (project.length > 0) {
    console.log(`Spell check (en-CA): ${targetSummary(project)}`)
    const result = run(process.execPath, [
      CSPELL,
      '--no-progress',
      '--no-summary',
      '--config',
      path.join(ROOT, 'cspell.json'),
      ...project
    ])
    status = result.status ?? 1
    if (status !== 0) return status
  }

  if (historical.length > 0) {
    console.log(`Spell check (en-GB historical): ${targetSummary(historical)}`)
    const result = run(process.execPath, [
      CSPELL,
      '--no-progress',
      '--no-summary',
      '--config',
      path.join(ROOT, 'cspell-upstream.json'),
      ...historical
    ])
    status = result.status ?? 1
  }

  return status
}

function runMarkdown (files) {
  if (files.length === 0) {
    console.log('Markdown check: no files matched; skipping.')
    return 0
  }

  console.log(`Markdown check: ${targetSummary(files)}`)
  const result = run(process.execPath, [
    MARKDOWNLINT,
    '--config',
    path.join(ROOT, '.markdownlint-cli2.jsonc'),
    ...files
  ])
  return result.status ?? 1
}

function lycheeAvailable () {
  const result = run('lychee', ['--version'], { capture: true })
  return result.status === 0
}

function runLinks (files, options) {
  if (files.length === 0) {
    console.log('Link check: no files matched; skipping.')
    return 0
  }

  if (!lycheeAvailable()) {
    console.error('Lychee is required for link checking. Install it from https://github.com/lycheeverse/lychee.')
    return 1
  }

  const anchorFailures = findBrokenLocalAnchors(ROOT, files)
  const downloadFailures = checkDownloadContracts(ROOT, files)

  for (const failure of anchorFailures) {
    console.error(`FAIL broken-anchor: ${failure.file}:${failure.line} | ${failure.target} | ${failure.reason}`)
  }
  for (const failure of downloadFailures) {
    console.error(`FAIL download-contract: ${failure.file}:${failure.line} | ${failure.target} | ${failure.reason}`)
  }

  const args = [
    '--config',
    path.join(ROOT, 'lychee.toml'),
    '--no-progress',
    '--format',
    'json',
    '--include-fragments=anchor-only'
  ]
  if (options.offline) args.push('--offline')
  args.push(...files)

  console.log(`Link check: ${targetSummary(files)}${options.offline ? ' (offline)' : ''}`)
  const result = run('lychee', args, { capture: true })

  let report
  try {
    report = JSON.parse(result.stdout)
  } catch {
    console.error('Lychee did not return JSON. Output follows:')
    if (result.stdout) console.error(result.stdout)
    if (result.stderr) console.error(result.stderr)
    return 1
  }

  const { failures, warnings } = summarizeLycheeReport(report)
  const summary = formatLinkSummary({ failures, warnings, totals: report })
  console.log(summary)

  fs.mkdirSync(REPORT_DIRECTORY, { recursive: true })
  fs.writeFileSync(REPORT_PATH, JSON.stringify({
    generatedAt: new Date().toISOString(),
    files,
    offline: options.offline,
    totals: {
      total: report.total,
      unique: report.unique,
      successful: report.successful,
      errors: report.errors,
      timeouts: report.timeouts,
      redirects: report.redirects,
      cached: report.cached
    },
    failures,
    warnings,
    local: {
      anchors: anchorFailures,
      downloadContracts: downloadFailures
    }
  }, null, 2))

  const localFailure = anchorFailures.length > 0 || downloadFailures.length > 0
  const linkFailure = failedLinkCheck(failures)
  const warnFailure = options.failOnWarn && warnings.length > 0

  return localFailure || linkFailure || warnFailure ? 1 : 0
}

function qualityTestFiles () {
  const directory = path.join(ROOT, 'tests/quality')
  if (!fs.existsSync(directory)) return []
  return fs.readdirSync(directory)
    .filter((file) => file.endsWith('.test.mjs'))
    .sort()
    .map((file) => path.join(directory, file))
}

function runQualityTests () {
  const files = qualityTestFiles()
  if (files.length === 0) {
    console.log('Quality tests: no test files found; skipping.')
    return 0
  }
  console.log(`Quality tests: ${files.length} file(s).`)
  const result = run(process.execPath, ['--test', ...files])
  return result.status ?? 1
}

function runDocs (files, options) {
  const spelling = runSpell(files, options)
  if (spelling !== 0) return spelling
  return runMarkdown(files)
}

function runCheck (files, options) {
  const tests = runQualityTests()
  if (tests !== 0) return tests
  const docs = runDocs(files, options)
  if (docs !== 0) return docs
  return runLinks(files, options)
}

function printChanges (result, base) {
  console.log(`Change classification against ${base || '(unknown)'}:`)
  console.log(`  documentation-only: ${result.docsOnly}`)
  console.log(`  needs build: ${result.needsBuild}`)
  console.log(`  needs browser tests: ${result.needsBrowser}`)
  console.log(`  needs defect synchronization: ${result.needsDefectSync}`)
  console.log(`  conservative fallback: ${result.conservative}`)
  for (const key of Object.keys(result)) {
    if (!Array.isArray(result[key]) || result[key].length === 0) continue
    console.log(`  ${key}: ${result[key].length}`)
    for (const file of result[key]) console.log(`    ${file}`)
  }
}

function main () {
  const options = parseArguments(process.argv.slice(2))
  if (!options.command) {
    console.error('Usage: node scripts/quality/cli.mjs <changes|spell|markdown|links|docs|check> [options]')
    process.exitCode = 1
    return
  }

  if (options.command === 'changes') {
    const base = options.base || process.env.QUALITY_BASE_REF || 'origin/master'
    const files = options.files.length > 0 ? options.files : getChangedFiles(base)
    const result = classifyChangedFiles(files)

    if (options.json) {
      console.log(JSON.stringify({ base, ...result }, null, 2))
    } else {
      printChanges(result, base)
    }

    if (options.githubOutput) {
      const outputPath = process.env.GITHUB_OUTPUT
      if (!outputPath) {
        console.error('GITHUB_OUTPUT is not set; cannot write workflow outputs.')
        process.exitCode = 1
        return
      }
      fs.appendFileSync(outputPath, `${toGitHubOutput(result)}\n`)
    }
    return
  }

  const files = resolveTargets(options)
  let status = 0

  switch (options.command) {
    case 'spell':
      status = runSpell(files, options)
      break
    case 'markdown':
      status = runMarkdown(files)
      break
    case 'links':
      status = runLinks(files, options)
      break
    case 'docs':
      status = runDocs(files, options)
      break
    case 'check':
      status = runCheck(files, options)
      break
    default:
      console.error(`Unknown command: ${options.command}`)
      status = 1
  }

  process.exitCode = status
}

main()
