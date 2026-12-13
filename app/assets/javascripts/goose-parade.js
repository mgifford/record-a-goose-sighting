/*
 * Scroll-linked "parade" on the Canada goose facts page.
 *
 * Nothing moves until the page scrolls. The listener is passive, updates are
 * batched into one animation frame, and only transforms change, so the
 * browser does not need to repeat layout while the animals move.
 */
(function () {
  'use strict'

  var scene = document.getElementById('goose-parade')
  if (!scene) return

  var layers = Array.prototype.slice.call(scene.querySelectorAll('[data-parade-direction]'))
  var pending = false

  function place () {
    pending = false

    var rect = scene.getBoundingClientRect()
    var viewport = window.innerHeight || document.documentElement.clientHeight
    var progress = (viewport - rect.top) / (viewport + rect.height)
    progress = Math.max(0, Math.min(1, progress))

    var width = scene.clientWidth

    layers.forEach(function (layer) {
      var distance = parseFloat(layer.getAttribute('data-parade-distance')) || 1
      var size = layer.offsetWidth
      var travel = (width + size) * progress * distance
      var x = layer.getAttribute('data-parade-direction') === 'right'
        ? travel - size
        : (distance < 1 ? -travel : width - travel)

      layer.style.transform = 'translateX(' + Math.round(x) + 'px)'
    })
  }

  function schedule () {
    if (pending) return
    pending = true
    window.requestAnimationFrame(place)
  }

  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  place()
})()
