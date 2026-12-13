/**
 * Goose walk booking page.
 */
(function () {
  'use strict'

  var FORMAT = /^(\d{2})\/(\d{2})\/(\d{4})$/
  var WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

  var form = document.getElementById('walk-form')
  var input = document.getElementById('walk-date')
  var opener = document.getElementById('walk-calendar-open')
  var picker = document.getElementById('walk-picker')
  var monthLabel = document.getElementById('walk-picker-month')
  var days = document.getElementById('walk-picker-days')
  var booked = document.getElementById('walk-booked')

  if (!form || !input || !booked) return

  function twoDigits (number) {
    return (number < 10 ? '0' : '') + number
  }

  function parse (value) {
    var match = FORMAT.exec(value)
    if (!match) return null
    var day = Number(match[1])
    var month = Number(match[2])
    var year = Number(match[3])
    var date = new Date(year, month - 1, day)
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null
    return date
  }

  function cell (text, className) {
    var element = document.createElement('div')
    element.className = className
    element.textContent = text
    return element
  }

  function drawMonth () {
    var today = new Date()
    var year = today.getFullYear()
    var month = today.getMonth()
    var count = new Date(year, month + 1, 0).getDate()
    var offset = (new Date(year, month, 1).getDay() + 6) % 7

    monthLabel.textContent = today.toLocaleDateString('en-CA', { month: 'long', year: 'numeric' })
    days.textContent = ''
    WEEKDAYS.forEach(function (name) {
      days.appendChild(cell(name, 'app-walk-picker__weekday'))
    })
    for (var blank = 0; blank < offset; blank += 1) {
      days.appendChild(cell('', 'app-walk-picker__blank'))
    }
    for (var day = 1; day <= count; day += 1) {
      var element = cell(String(day), 'app-walk-picker__day')
      element.setAttribute('data-date', twoDigits(day) + '/' + twoDigits(month + 1) + '/' + year)
      days.appendChild(element)
    }
  }

  if (opener && picker && monthLabel && days) {
    opener.addEventListener('click', function () {
      if (picker.hidden) drawMonth()
      picker.hidden = !picker.hidden
    })

    days.addEventListener('click', function (event) {
      var day = event.target.closest('.app-walk-picker__day')
      if (!day) return
      input.value = day.getAttribute('data-date')
      input.classList.remove('app-walk-date--refused')
      picker.hidden = true
    })
  }

  // The page handles its own form, so the journey's session script must not.
  form.addEventListener('submit', function (event) {
    event.preventDefault()
    event.stopPropagation()
    var date = parse(input.value)

    if (!date) {
      input.classList.add('app-walk-date--refused')
      return
    }

    input.classList.remove('app-walk-date--refused')
    booked.className = 'govuk-panel govuk-panel--confirmation app-walk-booked'
    booked.textContent = 'You have a place on the goose walk on ' +
      date.toLocaleDateString('en-CA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + '.'
  })
})()
