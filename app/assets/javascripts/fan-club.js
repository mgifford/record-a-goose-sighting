/**
 * Behaviour for the fan club membership form. Nothing is sent anywhere: the
 * form is checked in the browser and a welcome panel is shown when it is
 * complete. No answer is stored.
 */
(() => {
  'use strict'

  const SESSION_MILLISECONDS = 2 * 60 * 1000
  const FACT_LIMIT = 200
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  const form = document.getElementById('fan-club-form')
  if (!form) return

  const fields = {
    name: document.getElementById('club-name'),
    email: document.getElementById('club-email'),
    confirm: document.getElementById('club-email-confirm'),
    town: document.getElementById('club-town'),
    fact: document.getElementById('club-fact')
  }
  const summary = document.getElementById('club-error-summary')
  const summaryList = document.getElementById('club-error-list')
  const counter = document.getElementById('club-fact-count')
  const timedOut = document.getElementById('club-timed-out')
  const welcome = document.getElementById('club-welcome')
  const originalTitle = document.title

  function describe (input, ids) {
    if (ids.length > 0) {
      input.setAttribute('aria-describedby', ids.join(' '))
    } else {
      input.removeAttribute('aria-describedby')
    }
  }

  function showMessage (input, group, message, hintId) {
    group.classList.add('govuk-form-group--error')
    input.classList.add('govuk-input--error')
    message.hidden = false
    describe(input, [hintId, message.id].filter(Boolean))
  }

  function hideMessage (input, group, message, hintId) {
    group.classList.remove('govuk-form-group--error')
    input.classList.remove('govuk-input--error')
    message.hidden = true
    describe(input, [hintId].filter(Boolean))
  }

  const messages = {
    name: {
      input: fields.name,
      group: document.getElementById('club-name-group'),
      message: document.getElementById('club-name-error'),
      hint: null
    },
    email: {
      input: fields.email,
      group: document.getElementById('club-email-group'),
      message: document.getElementById('club-email-error'),
      hint: 'club-email-hint'
    },
    confirm: {
      input: fields.confirm,
      group: document.getElementById('club-email-confirm-group'),
      message: document.getElementById('club-email-confirm-error'),
      hint: null
    }
  }
  const townGroup = document.getElementById('club-town-group')

  function clearProblems () {
    for (const entry of Object.values(messages)) {
      hideMessage(entry.input, entry.group, entry.message, entry.hint)
    }
    townGroup.classList.remove('is-invalid')
    summaryList.replaceChildren()
    summary.hidden = true
    document.title = originalTitle
  }

  function updateCounter () {
    const remaining = FACT_LIMIT - fields.fact.value.length
    counter.textContent = remaining === FACT_LIMIT
      ? `You can enter up to ${FACT_LIMIT} characters`
      : `You have ${remaining} characters remaining`
  }

  function addSummaryLink (input, text) {
    const item = document.createElement('li')
    const link = document.createElement('a')
    link.href = `#${input.id}`
    link.textContent = text
    link.addEventListener('click', (event) => {
      event.preventDefault()
      input.focus()
      const label = document.querySelector(`label[for="${input.id}"]`)
      if (label) label.scrollIntoView()
    })
    item.append(link)
    summaryList.append(item)
  }

  function check () {
    const problems = []
    const name = fields.name.value.trim()
    const email = fields.email.value.trim()
    const confirm = fields.confirm.value.trim()

    if (name === '') problems.push(['name', 'Enter your name'])
    if (!EMAIL_PATTERN.test(email)) problems.push(['email', 'Invalid input.'])
    if (confirm !== email || confirm === '') problems.push(['confirm', 'The email addresses do not match'])

    return { problems, townMissing: fields.town.value.trim() === '' }
  }

  function onSubmit (event) {
    event.preventDefault()
    event.stopPropagation()

    clearProblems()
    const { problems, townMissing } = check()

    if (problems.length === 0 && !townMissing) {
      document.getElementById('club-welcome-name').textContent = fields.name.value.trim()
      form.hidden = true
      welcome.hidden = false
      document.getElementById('club-welcome-title').focus()
      return
    }

    for (const [key, text] of problems) {
      const entry = messages[key]
      showMessage(entry.input, entry.group, entry.message, entry.hint)
      addSummaryLink(entry.input, text)
    }
    if (townMissing) townGroup.classList.add('is-invalid')

    form.reset()
    updateCounter()

    if (problems.length > 0) {
      document.title = `Error: ${originalTitle}`
      summary.hidden = false
      summary.focus()
    }
  }

  fields.confirm.addEventListener('paste', (event) => event.preventDefault())

  fields.confirm.addEventListener('focus', () => {
    const entry = messages.confirm
    hideMessage(entry.input, entry.group, entry.message, entry.hint)
  })

  for (const radio of form.querySelectorAll('input[name="club-level"]')) {
    radio.addEventListener('change', () => fields.fact.focus())
  }

  fields.fact.addEventListener('input', updateCounter)
  form.addEventListener('submit', onSubmit)

  window.setTimeout(() => {
    if (form.hidden) return
    clearProblems()
    form.reset()
    updateCounter()
    timedOut.hidden = false
  }, SESSION_MILLISECONDS)
})()
