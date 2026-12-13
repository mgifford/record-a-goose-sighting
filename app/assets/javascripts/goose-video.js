/**
 * Hinterland film page.
 *
 * The YouTube player is only created when the play button is pressed, so the
 * page makes no request to YouTube until someone asks for the film.
 */
(function () {
  'use strict'

  var PLAYER_ORIGIN = 'https://www.youtube-nocookie.com/embed/'

  var frame = document.getElementById('film-frame')
  var play = document.getElementById('film-play')

  if (frame && play) {
    play.addEventListener('click', function () {
      var player = document.createElement('iframe')
      player.className = 'app-film__player'
      player.src = PLAYER_ORIGIN + encodeURIComponent(play.getAttribute('data-video-id')) + '?autoplay=1'
      player.title = "Hinterland Who's Who: the Canada goose (YouTube video)"
      player.width = '640'
      player.height = '360'
      player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
      player.allowFullscreen = true
      player.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin')
      frame.replaceChildren(player)
      player.focus()
    })
  }

  var save = document.getElementById('film-save')
  var saved = document.getElementById('film-saved')

  if (save && saved) {
    save.addEventListener('click', function () {
      saved.textContent = 'Saved. The film is in your watch later list.'
    })
  }

  // Browsers that block sound until the visitor interacts start the chorus at
  // the first key press or click instead.
  var chorus = document.getElementById('film-chorus')

  if (chorus) {
    var startChorus = function () {
      document.removeEventListener('keydown', startChorus, true)
      document.removeEventListener('pointerdown', startChorus, true)
      chorus.play().catch(function () {})
    }

    var attempt = chorus.play()
    if (attempt && typeof attempt.catch === 'function') {
      attempt.catch(function () {
        document.addEventListener('keydown', startChorus, true)
        document.addEventListener('pointerdown', startChorus, true)
      })
    }
  }
})()
