/**
 * Shared helpers for the documentation quality checks.
 *
 * These helpers are deliberately small and dependency-free. They classify
 * hand-authored Markdown, parse local links, and compute GitHub-style heading
 * anchors. They do not replace Lychee or markdownlint.
 */
import fs from 'node:fs'
import path from 'node:path'

export const GENERATED_DOCS = new Set([
  'docs/KNOWN-DEFECTS.md',
  'docs/DEFECT-COVERAGE.md',
  'docs/KNOWN-CONTROLS.md'
])

export const HISTORICAL_DOCS = new Set([
  'docs/original-goose-baseline.md'
])

const PRUNED_DIRECTORIES = new Set([
  '.git',
  '.cache',
  '.npm-cache',
  '.npm-logs',
  '.playwright',
  'dist',
  'dist-lab',
  'node_modules',
  'playwright-report',
  'test-results',
  'tests/quality/fixtures'
])

const DATA_DOWNLOAD_NAMES = [
  'known-defects.json',
  'known-defects.csv',
  'known-defects.schema.json',
  'manifest.json'
]

export function normalizeRepoPath (file) {
  return String(file)
    .replaceAll('\\', '/')
    .replace(/^\.\//, '')
    .replace(/^\/+/, '')
}

export function isGeneratedDoc (file) {
  return GENERATED_DOCS.has(normalizeRepoPath(file))
}

export function isHistoricalDoc (file) {
  const normalized = normalizeRepoPath(file)
  return HISTORICAL_DOCS.has(normalized) ||
    /(^|\/)original-goose-[^/]*\.md$/.test(normalized)
}

export function isQualityConfig (file) {
  const normalized = normalizeRepoPath(file)
  return [
    'cspell.json',
    'cspell-upstream.json',
    'cspell-project-words.txt',
    '.markdownlint-cli2.jsonc',
    '.gitignore',
    'lychee.toml'
  ].includes(normalized) ||
    normalized.startsWith('scripts/quality/') ||
    normalized.startsWith('tests/quality/')
}

export function isHandAuthoredDoc (file) {
  const normalized = normalizeRepoPath(file)
  if (!normalized.endsWith('.md')) return false
  if (GENERATED_DOCS.has(normalized)) return false
  if (normalized.startsWith('tests/quality/fixtures/')) return false
  if (normalized.startsWith('node_modules/')) return false
  if (PRUNED_DIRECTORIES.has(normalized.split('/')[0])) return false
  return true
}

export function collectHandAuthoredDocs (root = process.cwd()) {
  const found = []

  function walk (relativeDirectory) {
    const absoluteDirectory = path.join(root, relativeDirectory)
    for (const entry of fs.readdirSync(absoluteDirectory, { withFileTypes: true })) {
      const relativePath = normalizeRepoPath(path.join(relativeDirectory, entry.name))

      if (entry.isDirectory()) {
        if (PRUNED_DIRECTORIES.has(relativePath) || PRUNED_DIRECTORIES.has(entry.name)) continue
        walk(relativePath)
        continue
      }

      if (entry.isFile() && isHandAuthoredDoc(relativePath)) found.push(relativePath)
    }
  }

  walk('')
  return [...new Set(found)].sort()
}

function blankPreservingLines (value) {
  return value.replace(/[^\n]/g, ' ')
}

function stripCode (source) {
  return source
    .replace(/^```[\s\S]*?^```/gm, blankPreservingLines)
    .replace(/`[^`\n]*`/g, blankPreservingLines)
}

function lineNumber (source, index) {
  return source.slice(0, index).split('\n').length
}

function stripAngleBrackets (target) {
  if (target.startsWith('<') && target.endsWith('>')) return target.slice(1, -1)
  return target
}

/**
 * Returns inline Markdown links, images, and resolved reference-style links.
 * Code spans and fenced code blocks are ignored.
 */
export function parseMarkdownLinks (source) {
  const withoutCode = stripCode(source)
  const links = []
  const definitions = new Map()

  for (const match of withoutCode.matchAll(/^[ \t]*\[([^\]]+)\]:[ \t]*(\S+)/gm)) {
    definitions.set(match[1].trim().toLowerCase(), stripAngleBrackets(match[2]))
  }

  for (const match of withoutCode.matchAll(/(!?)\[([^\]]*)\]\(\s*(<[^>]*>|[^)\s]+)(?:\s+["'][^"']*["'])?\s*\)/g)) {
    links.push({
      image: match[1] === '!',
      text: match[2].trim(),
      target: stripAngleBrackets(match[3]),
      line: lineNumber(withoutCode, match.index)
    })
  }

  for (const match of withoutCode.matchAll(/\[([^\]]+)\]\[([^\]]*)\]/g)) {
    const label = (match[2] || match[1]).trim().toLowerCase()
    const target = definitions.get(label)
    if (!target) continue
    links.push({
      image: false,
      text: match[1].trim(),
      target,
      line: lineNumber(withoutCode, match.index)
    })
  }

  return links
}

export function isExternalTarget (target) {
  return /^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('//')
}

export function splitLinkTarget (target) {
  const hashIndex = target.indexOf('#')
  const withoutFragment = hashIndex === -1 ? target : target.slice(0, hashIndex)
  const fragment = hashIndex === -1 ? '' : target.slice(hashIndex + 1)
  const queryIndex = withoutFragment.indexOf('?')
  return {
    path: queryIndex === -1 ? withoutFragment : withoutFragment.slice(0, queryIndex),
    fragment
  }
}

export function resolveLocalPath (fromFile, target) {
  const { path: targetPath } = splitLinkTarget(target)
  if (targetPath === '') return normalizeRepoPath(fromFile)
  const resolved = targetPath.startsWith('/')
    ? targetPath.slice(1)
    : path.posix.join(path.posix.dirname(normalizeRepoPath(fromFile)), targetPath)
  return path.posix.normalize(resolved).replace(/^\.\//, '')
}

export function headingSlug (heading) {
  return heading
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

export function collectHeadingSlugs (source) {
  const withoutCode = stripCode(source)
  const seen = new Map()

  for (const match of withoutCode.matchAll(/^#{1,6}[ \t]+(.+?)[ \t]*#*[ \t]*$/gm)) {
    const base = headingSlug(match[1])
    if (!base) continue
    const count = seen.get(base) || 0
    seen.set(base, count + 1)
    if (count > 0) seen.set(`${base}-${count}`, 1)
  }

  return new Set(seen.keys())
}

export function findBrokenLocalAnchors (root, files) {
  const failures = []
  const cache = new Map()

  function headingsFor (file) {
    if (!cache.has(file)) {
      const absolute = path.join(root, file)
      cache.set(file, fs.existsSync(absolute) ? collectHeadingSlugs(fs.readFileSync(absolute, 'utf8')) : null)
    }
    return cache.get(file)
  }

  for (const file of files) {
    const absolute = path.join(root, file)
    if (!fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) continue
    const source = fs.readFileSync(absolute, 'utf8')

    for (const link of parseMarkdownLinks(source)) {
      if (!link.target.includes('#') || isExternalTarget(link.target)) continue
      const { fragment } = splitLinkTarget(link.target)
      if (!fragment || fragment.startsWith(':~:')) continue

      const targetFile = resolveLocalPath(file, link.target)
      if (!targetFile.endsWith('.md')) continue
      const headings = headingsFor(targetFile)
      if (headings === null) continue

      let anchor
      try {
        anchor = decodeURIComponent(fragment)
      } catch {
        anchor = fragment
      }

      if (!headings.has(anchor)) {
        failures.push({
          file,
          line: link.line,
          target: link.target,
          anchor,
          reason: `heading anchor not found in ${targetFile}`
        })
      }
    }
  }

  return failures
}

export function checkDownloadContracts (root, files) {
  const failures = []

  for (const file of files) {
    const absolute = path.join(root, file)
    if (!fs.existsSync(absolute)) continue
    const source = fs.readFileSync(absolute, 'utf8')

    for (const link of parseMarkdownLinks(source)) {
      const target = link.target
      let url
      try {
        url = new URL(target)
      } catch {
        continue
      }

      if (url.hostname !== 'github.com' || !url.pathname.includes('/blob/')) continue

      const isDataFile = DATA_DOWNLOAD_NAMES.some((name) => url.pathname.endsWith(name))
      const looksLikeDownload = /download|spreadsheet|registry/i.test(link.text)
      const looksLikeSource = /\bsource\b/i.test(link.text)
      if ((isDataFile || looksLikeDownload) && !looksLikeSource) {
        failures.push({
          file,
          line: link.line,
          target,
          reason: 'data download points at a GitHub HTML view; use a direct download URL'
        })
      }
    }
  }

  return failures
}
