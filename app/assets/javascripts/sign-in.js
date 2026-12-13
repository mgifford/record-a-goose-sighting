/**
 * Fan club sign-in page.
 */
(function () {
  'use strict'

  var INACTIVE_MILLISECONDS = 60000
  var WARNING_MILLISECONDS = 20000

  var form = document.getElementById('sign-in-form')
  var error = document.getElementById('sign-in-error')
  var errorText = document.getElementById('sign-in-error-text')
  var number = document.getElementById('sign-in-number')
  var password = document.getElementById('sign-in-password')
  var tiles = Array.prototype.slice.call(document.querySelectorAll('.app-challenge__tile'))
  var members = document.getElementById('members-area')
  var membersTitle = document.getElementById('members-title')
  var note = document.getElementById('members-note')
  var signedOut = document.getElementById('sign-in-signed-out')
  var warning = document.getElementById('members-timeout-warning')
  var stay = document.getElementById('members-stay')
  var cancel = document.getElementById('members-cancel')
  var cancelArea = document.getElementById('members-cancel-area')
  var cancelled = document.getElementById('members-cancelled')

  if (!form || !members) return

  var warningTimer = null
  var signOutTimer = null

  password.addEventListener('paste', function (event) {
    event.preventDefault()
  })

  tiles.forEach(function (tile) {
    tile.addEventListener('click', function () {
      tile.setAttribute('aria-pressed', tile.getAttribute('aria-pressed') === 'true' ? 'false' : 'true')
    })
  })

  function stopTimers () {
    window.clearTimeout(warningTimer)
    window.clearTimeout(signOutTimer)
  }

  function startTimers () {
    stopTimers()
    warning.hidden = true
    warningTimer = window.setTimeout(function () {
      warning.hidden = false
      stay.focus()
    }, INACTIVE_MILLISECONDS - WARNING_MILLISECONDS)
    signOutTimer = window.setTimeout(signOut, INACTIVE_MILLISECONDS)
  }

  function signOut () {
    stopTimers()
    warning.hidden = true
    members.hidden = true
    note.value = ''
    form.reset()
    tiles.forEach(function (tile) { tile.setAttribute('aria-pressed', 'false') })
    form.hidden = false
    signedOut.hidden = false
    number.focus()
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault()
    event.stopPropagation()

    var picked = tiles.some(function (tile) { return tile.getAttribute('aria-pressed') === 'true' })
    var missing = []
    if (!number.value.trim()) missing.push('Enter your membership number')
    if (!password.value) missing.push('Enter your password')
    if (!picked) missing.push('Select every Canada goose')
    if (missing.length > 0) {
      errorText.textContent = missing.join('. ')
      error.hidden = false
      return
    }

    error.hidden = true
    signedOut.hidden = true
    form.hidden = true
    members.hidden = false
    membersTitle.focus()
    startTimers()
  })

  members.addEventListener('input', startTimers)
  members.addEventListener('keydown', startTimers)
  members.addEventListener('pointerdown', startTimers)

  stay.addEventListener('click', function () {
    startTimers()
    note.focus()
  })

  cancel.addEventListener('click', function () {
    cancelArea.hidden = true
    cancelled.hidden = false
  })
})()
