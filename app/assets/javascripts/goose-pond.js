/**
 * Goose pond page: a set of small pond games.
 */
(function () {
  'use strict'

  var FIRST_POPUP_MILLISECONDS = 20000
  var POPUP_MILLISECONDS = 45000
  var SWIPE_DISTANCE = 40
  var SHAKE_ACCELERATION = 15
  var HONKS_TO_END_CHASE = 3

  var status = document.getElementById('pond-status')
  var soundSwitch = document.getElementById('pond-sound')
  var honkSound = new Audio(document.querySelector('meta[name="goose-base"]').content + 'public/media/honk.mp3')
  honkSound.preload = 'none'

  function say (message) {
    if (status) status.textContent = message
  }

  function soundOn () {
    return !soundSwitch || soundSwitch.getAttribute('aria-checked') === 'true'
  }

  function honk () {
    say('Honk!')
    if (!soundOn()) return
    honkSound.currentTime = 0
    honkSound.play().catch(function () {})
  }

  function scatter () {
    say('The geese scattered across the pond.')
  }

  // Waking the pond.
  var go = document.getElementById('pond-go')
  if (go) {
    go.addEventListener('click', function () {
      say('The pond is awake. The geese are paddling about.')
    })
  }

  if (soundSwitch) {
    soundSwitch.addEventListener('click', function () {
      soundSwitch.setAttribute('aria-checked', soundOn() ? 'false' : 'true')
    })
  }

  // Honk button: honks as soon as it is pressed.
  var honkButton = document.getElementById('pond-honk')
  if (honkButton) {
    honkButton.addEventListener('pointerdown', honk)
    honkButton.addEventListener('click', function (event) {
      if (event.detail === 0) honk()
    })
  }

  var call = document.getElementById('pond-call')
  if (call) {
    call.addEventListener('click', function () {
      say('The geese are coming over to see you.')
    })
  }

  // Feeding uses touch.
  var feed = document.getElementById('pond-feed')
  if (feed) {
    feed.addEventListener('touchend', function () {
      say('The geese ate the grain.')
    })
  }

  // Shaking the device.
  window.addEventListener('devicemotion', function (event) {
    var motion = event.accelerationIncludingGravity || event.acceleration
    if (!motion) return
    var size = Math.sqrt(
      Math.pow(motion.x || 0, 2) + Math.pow(motion.y || 0, 2) + Math.pow(motion.z || 0, 2)
    )
    if (size > SHAKE_ACCELERATION) scatter()
  })

  // Goose cards.
  var CARDS = [
    'A group of geese on the ground is a gaggle.',
    'A group of geese in the air is a skein.',
    'Goslings follow their parents within a day of hatching.',
    'Geese honk to keep the flock together when they fly.'
  ]
  var cards = document.getElementById('pond-cards')
  var cardText = document.getElementById('pond-card-text')
  var card = 0
  var swipeStart = null

  if (cards && cardText) {
    cards.addEventListener('pointerdown', function (event) {
      swipeStart = event.clientX
    })
    cards.addEventListener('pointerup', function (event) {
      if (swipeStart === null) return
      var distance = event.clientX - swipeStart
      swipeStart = null
      if (Math.abs(distance) < SWIPE_DISTANCE) return
      card = (card + (distance < 0 ? 1 : CARDS.length - 1)) % CARDS.length
      cardText.textContent = CARDS[card]
    })
  }

  // Lost gosling.
  var gosling = document.getElementById('pond-gosling')
  var mother = document.getElementById('pond-mother')
  var dragArea = document.getElementById('pond-drag-area')
  var drag = null

  if (gosling && mother && dragArea) {
    gosling.addEventListener('pointerdown', function (event) {
      event.preventDefault()
      gosling.setPointerCapture(event.pointerId)
      drag = { x: event.clientX - gosling.offsetLeft, y: event.clientY - gosling.offsetTop }
    })
    gosling.addEventListener('pointermove', function (event) {
      if (!drag) return
      gosling.style.left = (event.clientX - drag.x) + 'px'
      gosling.style.top = (event.clientY - drag.y) + 'px'
    })
    gosling.addEventListener('pointerup', function (event) {
      if (!drag) return
      drag = null
      var target = mother.getBoundingClientRect()
      if (event.clientX >= target.left && event.clientX <= target.right &&
          event.clientY >= target.top && event.clientY <= target.bottom) {
        say('The gosling is back with its mother.')
      }
    })
  }

  // Pond view zoom.
  var picture = document.getElementById('pond-view-picture')
  var zoom = 1
  function setZoom (change) {
    zoom = Math.min(3, Math.max(1, zoom + change))
    if (picture) picture.style.transform = 'scale(' + zoom + ')'
  }
  var zoomIn = document.getElementById('pond-zoom-in')
  var zoomOut = document.getElementById('pond-zoom-out')
  if (zoomIn) zoomIn.addEventListener('click', function () { setZoom(0.5) })
  if (zoomOut) zoomOut.addEventListener('click', function () { setZoom(-0.5) })

  // Flight path drawing.
  var canvas = document.getElementById('pond-flight-canvas')
  if (canvas && canvas.getContext) {
    var context = canvas.getContext('2d')
    var drawing = false
    var points = 0
    var position = function (event) {
      var box = canvas.getBoundingClientRect()
      return {
        x: (event.clientX - box.left) * (canvas.width / box.width),
        y: (event.clientY - box.top) * (canvas.height / box.height)
      }
    }
    context.lineWidth = 3
    context.strokeStyle = '#1d70b8'
    canvas.addEventListener('pointerdown', function (event) {
      drawing = true
      points = 0
      var point = position(event)
      context.beginPath()
      context.moveTo(point.x, point.y)
    })
    canvas.addEventListener('pointermove', function (event) {
      if (!drawing) return
      var point = position(event)
      context.lineTo(point.x, point.y)
      context.stroke()
      points += 1
    })
    canvas.addEventListener('pointerup', function () {
      if (drawing && points > 1) say('Flight path saved.')
      drawing = false
    })
  }

  // Goose chase.
  var chaseStart = document.getElementById('pond-chase-start')
  var chase = document.getElementById('pond-chase')
  var chaseGoose = document.getElementById('pond-chase-goose')
  var chasing = false
  var honksInChase = 0

  function endChase () {
    chasing = false
    chase.hidden = true
    chaseStart.focus()
    say('The goose got tired of being chased.')
  }

  if (chaseStart && chase && chaseGoose) {
    chaseStart.addEventListener('click', function () {
      chasing = true
      honksInChase = 0
      chase.hidden = false
      chaseGoose.focus()
    })
    chaseGoose.addEventListener('click', function () {
      say('The goose slipped away.')
    })
  }

  // Keys: H honks and S scatters, anywhere on the page except in text fields.
  document.addEventListener('keydown', function (event) {
    if (chasing && event.key === 'Tab') {
      event.preventDefault()
      chaseGoose.focus()
      return
    }

    if (event.ctrlKey || event.metaKey || event.altKey) return
    var target = event.target
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return

    var key = event.key.toLowerCase()
    if (key === 'h') {
      honk()
      if (chasing) {
        honksInChase += 1
        if (honksInChase >= HONKS_TO_END_CHASE) endChase()
      }
    } else if (key === 's') {
      scatter()
    }
  }, true)

  // Gander tooltip.
  var term = document.getElementById('pond-gander-term')
  var tip = document.getElementById('pond-gander-tip')
  if (term && tip) {
    var showTip = function () { tip.hidden = false }
    var hideTip = function () { tip.hidden = true }
    term.addEventListener('mouseenter', showTip)
    term.addEventListener('mouseleave', hideTip)
    term.addEventListener('focus', showTip)
    term.addEventListener('blur', hideTip)
  }

  // Search.
  var search = document.getElementById('pond-search')
  var searchTips = document.getElementById('pond-search-tips')
  var searchForm = document.getElementById('pond-search-form')
  var searchResult = document.getElementById('pond-search-result')
  var tipsShown = false

  if (search && searchTips) {
    search.addEventListener('focus', function () {
      if (tipsShown) return
      tipsShown = true
      searchTips.hidden = false
      searchTips.focus()
    })
  }

  if (searchForm && searchResult) {
    searchForm.addEventListener('submit', function (event) {
      event.preventDefault()
      event.stopPropagation()
      searchResult.textContent = 'The pond search is closed for the winter.'
    })
  }

  // Goose fact of the minute.
  var FACTS = [
    'Canada geese can sleep while floating on the water.',
    'Adult Canada geese cannot fly for a few weeks each summer, while they grow new flight feathers.',
    'Goslings can swim within a day of hatching.'
  ]
  var popup = document.getElementById('pond-popup')
  var popupText = document.getElementById('pond-popup-text')
  var popupOk = document.getElementById('pond-popup-ok')
  var fact = 0
  var returnFocus = null

  if (popup && popupText && popupOk) {
    var showFact = function () {
      if (!popup.hidden) return
      returnFocus = document.activeElement
      popupText.textContent = FACTS[fact % FACTS.length]
      fact += 1
      popup.hidden = false
      popupOk.focus()
    }

    window.setTimeout(function () {
      showFact()
      window.setInterval(showFact, POPUP_MILLISECONDS)
    }, FIRST_POPUP_MILLISECONDS)

    popupOk.addEventListener('click', function () {
      popup.hidden = true
      if (returnFocus && typeof returnFocus.focus === 'function') returnFocus.focus()
    })
  }
})()
