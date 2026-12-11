/**
 * Classify Lychee results for a documentation link check.
 *
 * Lychee resolves links. This module decides whether a result is a permanent
 * failure, a warning that needs review, or a transient condition that should
 * not delete a valid reference.
 */
const FAIL_CATEGORIES = new Set([
  'broken-internal',
  'missing-external',
  'client-error',
  'broken-anchor',
  'download-contract'
])

function extractStatusCode (text) {
  const match = String(text).match(/\b([45]\d\d)\b/)
  return match ? Number(match[1]) : null
}

export function classifyLinkFailure ({ url, status = {}, source = '', line = null }) {
  const text = `${status.text || ''} ${status.details || ''}`.toLowerCase()
  const code = extractStatusCode(text)
  const isLocal = String(url).startsWith('file://')

  let category
  let severity

  if (isLocal && /file not found|no such file|not found/.test(text)) {
    category = 'broken-internal'
    severity = 'fail'
  } else if (code === 404 || code === 410) {
    category = isLocal ? 'broken-internal' : 'missing-external'
    severity = 'fail'
  } else if (code === 401 || code === 403) {
    category = 'restricted'
    severity = 'warn'
  } else if (code === 429) {
    category = 'rate-limited'
    severity = 'warn'
  } else if (code !== null && code >= 500) {
    category = 'transient'
    severity = 'warn'
  } else if (code !== null && code >= 400) {
    category = 'client-error'
    severity = 'fail'
  } else if (/timeout|timed out/.test(text)) {
    category = 'unverified'
    severity = 'warn'
  } else if (/network error|dns|tls|certificate|connection|unrecognised|unsupported/.test(text)) {
    category = 'unverified'
    severity = 'warn'
  } else {
    category = 'unknown'
    severity = 'warn'
  }

  return {
    url,
    source,
    line,
    category,
    severity,
    detail: (status.text || status.details || '').trim()
  }
}

function entriesFor (map, source) {
  if (!map || typeof map !== 'object') return []
  const entries = map[source]
  if (!Array.isArray(entries)) return []
  return entries.map((entry) => ({
    url: entry.url,
    source,
    line: entry.span?.line ?? null,
    status: entry.status || {}
  }))
}

export function summarizeLycheeReport (report) {
  const failures = []
  const warnings = []

  for (const [source, value] of Object.entries(report.error_map || {})) {
    if (!Array.isArray(value)) continue
    for (const entry of entriesFor({ [source]: value }, source)) {
      const classified = classifyLinkFailure(entry)
      if (classified.severity === 'fail') failures.push(classified)
      else warnings.push(classified)
    }
  }

  for (const [source, value] of Object.entries(report.timeout_map || {})) {
    if (!Array.isArray(value)) continue
    for (const entry of entriesFor({ [source]: value }, source)) {
      warnings.push({
        url: entry.url,
        source,
        line: entry.line,
        category: 'timeout',
        severity: 'warn',
        detail: entry.status?.text || 'timed out'
      })
    }
  }

  for (const [source, value] of Object.entries(report.redirect_map || {})) {
    if (!Array.isArray(value)) continue
    for (const entry of entriesFor({ [source]: value }, source)) {
      warnings.push({
        url: entry.url,
        source,
        line: entry.line,
        category: 'redirect',
        severity: 'warn',
        detail: entry.status?.text || 'redirect followed'
      })
    }
  }

  return { failures, warnings }
}

export function failedLinkCheck (failures) {
  return failures.some((entry) => FAIL_CATEGORIES.has(entry.category) || entry.severity === 'fail')
}

function lineSuffix (entry) {
  const location = entry.line ? `${entry.source}:${entry.line}` : entry.source
  return `${location} | ${entry.url} | ${entry.detail || entry.category}`
}

export function formatLinkSummary ({ failures, warnings, totals }) {
  const lines = []
  const total = totals?.total ?? 0
  const unique = totals?.unique ?? 0
  const successful = totals?.successful ?? 0
  const cached = totals?.cached ?? 0

  lines.push(`Link check: ${unique} unique (${total} total), ${successful} successful, ${cached} cached.`)

  if (warnings.length > 0) {
    lines.push(`Warnings (${warnings.length}):`)
    for (const entry of warnings) lines.push(`  WARN ${entry.category}: ${lineSuffix(entry)}`)
  }

  if (failures.length > 0) {
    lines.push(`Failures (${failures.length}):`)
    for (const entry of failures) lines.push(`  FAIL ${entry.category}: ${lineSuffix(entry)}`)
  } else {
    lines.push('Failures: none.')
  }

  return lines.join('\n')
}
