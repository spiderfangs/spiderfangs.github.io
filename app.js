var tabTitles = ["<_<", ">_<", ">_>"]
var tabNum = 0
setInterval(function() {
  document.title = tabTitles[tabNum]
  tabNum = tabNum + 1
  if (tabNum >= tabTitles.length) tabNum = 0
}, 3000)

var playIcon = '<svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor"><polygon points="0,0 10,5 0,10"/></svg>'
var pauseIcon = '<svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor"><rect x="0" y="0" width="3" height="10"/><rect x="5" y="0" width="3" height="10"/></svg>'
var arrowIcon = '<svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor"><polygon points="0,0 10,5 0,10"/></svg>'
var discordIcon = '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057.1 18.08.11 18.1.13 18.11a19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/></svg>'

var bars = '<div class="bars"><span></span><span></span><span></span></div>'

function isVideo(src) {
  return /\.(mp4|webm|ogg)$/i.test(src)
}

function trackListHtml(tracks, active) {
  var html = ''
  for (var i = 0; i < tracks.length; i++) {
    var cls = 'trk-item'
    var b = ''
    if (i == active) {
      cls = 'trk-item active'
      b = bars
    }
    html += `
      <div class="${cls}" data-idx="${i}">
        <span class="trk-num">${i + 1}</span>
        <span class="trk-name">${tracks[i].title}</span>
        ${b}
      </div>`
  }
  return html
}

function dotsHtml(count) {
  var html = ''
  for (var i = 0; i < count; i++) {
    var cls = 'dot'
    if (i == 0) cls = 'dot active'
    html += '<button class="' + cls + '" data-idx="' + i + '" aria-label="Slide ' + (i + 1) + '"></button>'
  }
  return html
}

function fillSidebar() {
  var user = SITE.user

  document.querySelector('.sb-username').textContent = user.name
  var av = document.querySelector('.sb-avatar img')
  av.alt = user.name
  av.src = user.avatar

  var box = document.getElementById('status-primary')
  box.querySelector('.s-name').textContent = user.name
  box.querySelector('.s-handle').textContent = user.handle
  box.querySelector('.s-dot').classList.add('s-' + user.status)
  var status = box.querySelector('.s-status-text')
  status.classList.add('s-' + user.status)
  status.textContent = user.status

  var alts = []
  if (user.altDiscordIds) {
    for (var i = 0; i < user.altDiscordIds.length; i++) {
      if (user.altDiscordIds[i]) alts.push(user.altDiscordIds[i])
    }
  }

  if (alts.length > 0) {
    var stack = document.getElementById('acct-stack')
    stack.setAttribute('role', 'button')
    stack.setAttribute('tabindex', '0')
    stack.setAttribute('aria-expanded', 'false')
    box.insertAdjacentHTML('beforeend', '<span class="stack-caret">' + arrowIcon + '</span>')

    var altBoxes = ''
    for (var i = 0; i < alts.length; i++) {
      altBoxes += `
        <div class="status-box alt-box" data-uid="${alts[i]}">
          <div class="disc-av">${discordIcon}</div>
          <div class="s-info">
            <div class="s-name-row"><span class="s-name">&nbsp;</span></div>
            <div class="s-handle"></div>
            <div class="s-status-row">
              <span class="s-dot s-offline"></span>
              <span class="s-status-text s-offline">offline</span>
            </div>
          </div>
        </div>`
    }
    stack.insertAdjacentHTML('beforeend', altBoxes)
  }

  if (SITE.links.length > 0) {
    var btns = ''
    for (var i = 0; i < SITE.links.length; i++) {
      btns += '<a class="link-btn" href="' + SITE.links[i].url + '" target="_blank" rel="noopener">' + SITE.links[i].label + '</a>'
    }
    document.getElementById('sidebar').insertAdjacentHTML('beforeend', `
      <div id="links-section">
        <div class="section-lbl">links</div>
        <div class="links-row">${btns}</div>
      </div>`)
  }
}

function fillMain() {
  var tracks = SITE.music.tracks
  var first = SITE.music.defaultTrack
  document.getElementById('trk-title').textContent = tracks[first].title
  document.getElementById('tlist').innerHTML = trackListHtml(tracks, first)

  document.querySelector('.about-txt').textContent = SITE.about

  var pics = SITE.gallery.items
  document.getElementById('gal-title').textContent = SITE.gallery.title
  var img = document.getElementById('gimg')
  img.alt = pics[0].caption
  img.src = pics[0].image
  document.getElementById('gnum').textContent = pics[0].number
  document.getElementById('gcap').textContent = pics[0].caption
  document.getElementById('gdots').innerHTML = dotsHtml(pics.length)

  var bottom = SITE.bottomMedia
  document.getElementById('bottom-label').textContent = bottom.label
  var media
  if (isVideo(bottom.src)) {
    media = '<video src="' + bottom.src + '" autoplay loop muted playsinline></video>'
  } else {
    media = '<img src="' + bottom.src + '" alt="media" onerror="this.style.display=\'none\'" />'
  }
  document.querySelector('.media-w').insertAdjacentHTML('afterbegin', media)
}

// storage throws if site data is blocked dont let it kill everything
function getSaved(key) {
  try {
    return localStorage.getItem(key)
  } catch (e) {
    return null
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch (e) {}
}

function formatTime(secs) {
  if (!isFinite(secs)) return '0:00'
  var m = Math.floor(secs / 60)
  var s = Math.floor(secs % 60)
  if (s < 10) s = '0' + s
  return m + ':' + s
}

function initPlayer() {
  var tracks = SITE.music.tracks
  var cur = SITE.music.defaultTrack
  var playing = false

  var audio = new Audio()
  window.__playerAudio = audio
  audio.src = tracks[cur].file
  audio.preload = 'metadata'

  var vol = parseFloat(getSaved('biolink_vol') || '0.5')
  audio.volume = vol

  var prevBtn = document.getElementById('bp')
  var stopBtn = document.getElementById('bs')
  var playBtn = document.getElementById('bpl')
  var nextBtn = document.getElementById('bn')
  var volSlider = document.getElementById('vs')
  var volFill = document.getElementById('vf')
  var seek = document.getElementById('ps')
  var seekFill = document.getElementById('pf')
  var curTime = document.getElementById('tc')
  var totalTime = document.getElementById('tt')
  var title = document.getElementById('trk-title')
  var list = document.getElementById('tlist')

  volSlider.value = vol
  volFill.style.width = (vol * 100) + '%'

  function updateList() {
    title.textContent = tracks[cur].title
    var items = list.querySelectorAll('.trk-item')
    for (var i = 0; i < items.length; i++) {
      var b = items[i].querySelector('.bars')
      if (i == cur) {
        items[i].classList.add('active')
        if (!b) {
          var d = document.createElement('div')
          d.className = 'bars'
          d.innerHTML = '<span></span><span></span><span></span>'
          items[i].appendChild(d)
        }
      } else {
        items[i].classList.remove('active')
        if (b) b.remove()
      }
    }
  }

  function setIcon() {
    if (playing) playBtn.innerHTML = pauseIcon
    else playBtn.innerHTML = playIcon
  }

  function startPlaying() {
    audio.play().then(function() {
      playing = true
      setIcon()
    }).catch(function() {})
  }

  function load(idx, autoplay) {
    cur = idx
    audio.src = tracks[idx].file
    audio.load()
    updateList()
    if (autoplay) startPlaying()
  }

  function toggle() {
    if (playing) audio.pause()
    else audio.play().catch(function() {})
  }

  function nextTrack() {
    load((cur + 1) % tracks.length, playing)
  }

  function prevTrack() {
    load((cur - 1 + tracks.length) % tracks.length, playing)
  }

  audio.addEventListener('play', function() {
    playing = true
    setIcon()
  })
  audio.addEventListener('pause', function() {
    playing = false
    setIcon()
  })
  audio.addEventListener('ended', function() {
    load((cur + 1) % tracks.length, true)
  })
  audio.addEventListener('loadedmetadata', function() {
    totalTime.textContent = formatTime(audio.duration)
  })
  audio.addEventListener('timeupdate', function() {
    if (!audio.duration) return
    var p = audio.currentTime / audio.duration
    curTime.textContent = formatTime(audio.currentTime)
    seek.value = p
    seekFill.style.width = (p * 100) + '%'
  })

  playBtn.addEventListener('click', toggle)
  stopBtn.addEventListener('click', function() { audio.pause() })
  prevBtn.addEventListener('click', prevTrack)
  nextBtn.addEventListener('click', nextTrack)

  seek.addEventListener('input', function() {
    if (audio.duration) audio.currentTime = seek.value * audio.duration
    seekFill.style.width = (seek.value * 100) + '%'
  })

  volSlider.addEventListener('input', function() {
    var v = parseFloat(volSlider.value)
    audio.volume = v
    volFill.style.width = (v * 100) + '%'
    save('biolink_vol', v)
  })

  list.addEventListener('click', function(e) {
    var item = e.target.closest('.trk-item')
    if (!item) return
    var idx = parseInt(item.dataset.idx)
    if (idx == cur) toggle()
    else load(idx, true)
  })

  function setPlaylist(newTracks, opts) {
    if (!newTracks || newTracks.length == 0) return
    if (!opts) opts = {}
    var wasPlaying = playing
    tracks = newTracks
    cur = 0
    list.innerHTML = trackListHtml(tracks, 0)
    audio.src = tracks[0].file
    audio.preload = 'auto'
    audio.load()
    title.textContent = tracks[0].title

    if (opts.autoplay && (opts.force || wasPlaying)) {
      if (audio.readyState >= 2) startPlaying()
      else audio.addEventListener('canplay', startPlaying, { once: true })
    }
  }
  window.__player = { setPlaylist: setPlaylist }

  document.addEventListener('keydown', function(e) {
    if (e.target != document.body) return
    if (e.code == 'Space') {
      e.preventDefault()
      toggle()
    }
    if (e.code == 'ArrowRight') nextTrack()
    if (e.code == 'ArrowLeft') prevTrack()
  })
}

function initGallery() {
  var items = SITE.gallery.items
  var fadeTime = 600
  var cur = 0
  var pending = null
  var fadeTimer = null
  var autoTimer = null

  var img = document.getElementById('gimg')
  var num = document.getElementById('gnum')
  var cap = document.getElementById('gcap')
  var dots = document.getElementById('gdots')

  function wrap(i) {
    return ((i % items.length) + items.length) % items.length
  }

  function target() {
    if (pending === null) return cur
    return pending
  }

  function setFade(on) {
    img.classList.toggle('fade', on)
    num.classList.toggle('fade', on)
    cap.classList.toggle('fade', on)
  }

  function show(idx) {
    cur = idx
    img.src = items[cur].image
    num.textContent = items[cur].number
    cap.textContent = items[cur].caption
    var allDots = dots.querySelectorAll('.dot')
    for (var i = 0; i < allDots.length; i++) {
      allDots[i].classList.toggle('active', i == cur)
    }
  }

  function goTo(idx, auto) {
    var next = wrap(idx)
    if (!auto) restartAuto()
    if (fadeTimer) {
      pending = next
      return
    }
    if (next == cur) return
    pending = next
    setFade(true)
    fadeTimer = setTimeout(function() {
      show(pending)
      setFade(false)
      fadeTimer = null
      pending = null
    }, fadeTime)
  }

  function restartAuto() {
    clearInterval(autoTimer)
    autoTimer = setInterval(function() {
      goTo(target() + 1, true)
    }, 6000)
  }

  document.getElementById('gprev').addEventListener('click', function() {
    goTo(target() - 1)
  })
  document.getElementById('gnext').addEventListener('click', function() {
    goTo(target() + 1)
  })
  dots.addEventListener('click', function(e) {
    var d = e.target.closest('.dot')
    if (d) goTo(parseInt(d.dataset.idx))
  })
  restartAuto()

  window.__gallery = {
    setItems: function(newItems) {
      if (!newItems || newItems.length == 0) return
      clearTimeout(fadeTimer)
      fadeTimer = null
      pending = null
      setFade(false)
      items = newItems
      cur = 0
      img.style.display = ''
      img.src = items[0].image
      num.textContent = items[0].number
      cap.textContent = items[0].caption
      dots.innerHTML = dotsHtml(items.length)
      restartAuto()
    }
  }
}

var BUNNY = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><defs><mask id="bunny-ear-mask"><rect width="24" height="24" fill="#fff"/><circle cx="12" cy="15.5" r="5.6" fill="#000"/></mask></defs><g mask="url(#bunny-ear-mask)"><g transform="translate(9.6 11) rotate(-9)"><path d="M-1.1 0C-2.1-2.6-2.2-6.2-1.5-8-1.1-9.1 1.1-9.1 1.5-8 2.2-6.2 2.1-2.6 1.1 0"/><path d="M0-2.4V-6.9" stroke-width="1" opacity=".7"/></g><path d="M13.3 10.5C13.1 8.3 13.4 6.3 14.3 5.1 15.2 3.9 16.9 3.6 18.6 4.3 19.8 4.8 19.9 6 18.9 6.5 17.7 7.1 16.5 7.2 15.7 8 15.1 8.7 15 9.8 15.2 10.6"/></g><circle cx="12" cy="15.5" r="5.6"/><circle cx="10" cy="15" r=".65" fill="currentColor" stroke="none"/><circle cx="14" cy="15" r=".65" fill="currentColor" stroke="none"/><path d="M11.4 16.4h1.2l-.6.65z" fill="currentColor" stroke-width=".6"/><path d="M12 17.05c-.2.6-.8.8-1.3.5M12 17.05c.2.6.8.8 1.3.5" stroke-width="1"/><ellipse cx="8.6" cy="16.9" rx="1" ry=".55" fill="currentColor" stroke="none" opacity=".4"/><ellipse cx="15.4" cy="16.9" rx="1" ry=".55" fill="currentColor" stroke="none" opacity=".4"/></svg>`
var PAW = `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M12 11.2c-1.9 0-3.2 1.5-4.3 3.3-.9 1.4-2.4 2.4-2.6 4.2-.2 1.7 1 3 2.7 3 1.5 0 2.6-.7 4.2-.7s2.7.7 4.2.7c1.7 0 2.9-1.3 2.7-3-.2-1.8-1.7-2.8-2.6-4.2-1.1-1.8-2.4-3.3-4.3-3.3z"/><ellipse cx="9.1" cy="5.4" rx="2.1" ry="2.8" transform="rotate(-10 9.1 5.4)"/><ellipse cx="14.9" cy="5.4" rx="2.1" ry="2.8" transform="rotate(10 14.9 5.4)"/><ellipse cx="4.5" cy="10.4" rx="1.9" ry="2.5" transform="rotate(-28 4.5 10.4)"/><ellipse cx="19.5" cy="10.4" rx="1.9" ry="2.5" transform="rotate(28 19.5 10.4)"/></svg>`

function setFavicon(her) {
  var fav = document.getElementById('fav')
  if (!fav) return
  var svg = PAW
  var color = '#111'
  if (her) {
    svg = BUNNY
    color = '#ff8fbf'
  }
  svg = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')
  svg = svg.replace(/currentColor/g, color)
  fav.href = 'data:image/svg+xml,' + encodeURIComponent(svg)
}

// grah grah boom
function swapImages(her) {
  var av = document.querySelector('.sb-avatar img')
  if (av) {
    if (her) av.src = HER_WORLD.avatar
    else av.src = SITE.user.avatar
  }

  if (window.__gallery) {
    if (her) window.__gallery.setItems(HER_WORLD.gallery)
    else window.__gallery.setItems(SITE.gallery.items)
  }

  // video or img, gotta make a new one cant just change the src
  var box = document.querySelector('.media-w')
  if (!box) return
  var media = SITE.bottomMedia
  if (her) media = HER_WORLD.bottomMedia
  var old = box.querySelector('img, video')
  var el
  if (isVideo(media.src)) {
    el = document.createElement('video')
    el.autoplay = true
    el.loop = true
    el.muted = true
    el.playsInline = true
    el.setAttribute('muted', '')
    el.setAttribute('playsinline', '')
  } else {
    el = document.createElement('img')
    el.alt = 'media'
    el.onerror = function() { this.style.display = 'none' }
  }
  el.src = media.src
  if (old) old.replaceWith(el)
  else box.prepend(el)
}

function setText(id, text) {
  var el = document.getElementById(id)
  if (el) el.textContent = text
}

function swapText(her) {
  var name = document.querySelector('.sb-username')
  var about = document.querySelector('.about-txt')
  if (her) {
    if (name) name.textContent = HER_WORLD.name
    if (about) about.textContent = HER_WORLD.about
    setText('gal-title', HER_WORLD.galleryTitle)
    setText('bottom-label', HER_WORLD.bottomMedia.label)
    setText('wall-title', HER_WORLD.wallTitle)
  } else {
    if (name) name.textContent = SITE.user.name
    if (about) about.textContent = SITE.about
    setText('gal-title', SITE.gallery.title)
    setText('bottom-label', SITE.bottomMedia.label)
    setText('wall-title', SITE.wall.title)
  }

  var links = document.getElementById('links-section')
  if (links) {
    if (her && HER_WORLD.hideLinks) links.style.display = 'none'
    else links.style.display = ''
  }
}

var herSide = false

function setSide(her, animate) {
  herSide = her
  var bunny = document.getElementById('her-bunny')

  if (animate) {
    document.body.classList.add('theme-transition')
    setTimeout(function() {
      document.body.classList.remove('theme-transition')
    }, 1500)
  }

  if (her) {
    document.body.classList.add('princess-mode')
    bunny.innerHTML = PAW
    bunny.setAttribute('aria-pressed', 'true')
    bunny.setAttribute('aria-label', 'Return to the dark world')
  } else {
    document.body.classList.remove('princess-mode')
    bunny.innerHTML = BUNNY
    bunny.setAttribute('aria-pressed', 'false')
    bunny.setAttribute('aria-label', 'Enter her world')
  }

  if (HER_WORLD.swapMusic && window.__player) {
    var tracks = SITE.music.tracks
    if (her) tracks = HER_WORLD.music.tracks
    window.__player.setPlaylist(tracks, { autoplay: animate, force: her && animate })
  }
  if (HER_WORLD.swapImages) swapImages(her)
  setFavicon(her)
  swapText(her)
  loadWall()

  if (her) setDiscordId(HER_WORLD.discordUserId)
  else setDiscordId(SITE.user.discordUserId)

  if (her) save('her_world', '1')
  else save('her_world', '0')
}

function initHerWorld() {
  var bunny = document.getElementById('her-bunny')
  if (!bunny) return

  bunny.innerHTML = BUNNY
  bunny.addEventListener('click', function() {
    var site = location.hostname.replace(/^www\./, '')
    if (site == 'boyfie.org') {
      location.href = 'https://girlfie.org'
      return
    }
    if (site == 'girlfie.org') {
      location.href = 'https://boyfie.org'
      return
    }
    setSide(!herSide, true)
  })

  var params = new URLSearchParams(location.search)
  var host = location.hostname.replace(/^www\./, '')
  var start = false
  if (params.has('her')) start = true
  else if (params.has('me')) start = false
  else if (host == 'girlfie.org') start = true
  else if (host == 'boyfie.org') start = false
  else start = getSaved('her_world') == '1'

  setFavicon(start)

  var name = SITE.user.name
  if (start) name = HER_WORLD.name
  var introText = document.querySelector('.intro-text')
  if (introText) introText.textContent = name
  var intro = document.getElementById('intro')
  if (intro) intro.setAttribute('aria-label', name)
  document.title = name

  if (start) setSide(true, false)
}

function timeAgo(ms) {
  var s = Math.floor((Date.now() - ms) / 1000)
  if (s < 60) return 'just now'
  var m = Math.floor(s / 60)
  if (m < 60) return m + 'm ago'
  var h = Math.floor(m / 60)
  if (h < 24) return h + 'h ago'
  var d = Math.floor(h / 24)
  if (d < 30) return d + 'd ago'
  return new Date(ms).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

function wallEntry(e) {
  var row = document.createElement('div')
  row.className = 'wall-entry'

  var top = document.createElement('div')
  top.className = 'wall-top'
  var who = document.createElement('span')
  who.className = 'wall-name'
  who.textContent = e.name
  var when = document.createElement('span')
  when.className = 'wall-time'
  when.textContent = timeAgo(e.created_at)
  when.title = new Date(e.created_at).toLocaleString()
  top.appendChild(who)
  top.appendChild(when)

  var text = document.createElement('div')
  text.className = 'wall-text'
  text.textContent = e.body

  row.appendChild(top)
  row.appendChild(text)
  return row
}

var loadWall = function() {}

function initWall() {
  var form = document.getElementById('wall-form')
  var list = document.getElementById('wall-list')
  var nameBox = document.getElementById('wall-name')
  var bodyBox = document.getElementById('wall-body')
  var send = document.getElementById('wall-send')
  var msg = document.getElementById('wall-msg')
  var count = document.getElementById('wall-count')
  var entries = []

  setText('wall-title', SITE.wall.title)
  nameBox.value = getSaved('wall_name') || ''

  // opening the private link (#key=...) once saves this browser's key for the locked names,
  // then the key is wiped from the address bar so it doesnt get shared by accident
  var keyMatch = location.hash.match(/[#&]key=([A-Za-z0-9_-]{16,})/)
  if (keyMatch) {
    save('wall_key', keyMatch[1])
    history.replaceState(null, '', location.pathname + location.search)
  }

  function show() {
    list.innerHTML = ''
    if (!entries.length) {
      list.innerHTML = '<div class="wall-empty">nobody yet, be first</div>'
    }
    for (var i = 0; i < entries.length; i++) list.appendChild(wallEntry(entries[i]))
    count.textContent = entries.length ? entries.length : ''
  }

  function say(text, bad) {
    msg.textContent = text
    msg.classList.toggle('bad', !!bad)
  }

  var loaded = null

  loadWall = function() {
    var side = herSide ? 'her' : 'me'
    if (side == loaded) return
    loaded = side
    entries = []
    count.textContent = ''
    say('')
    list.innerHTML = '<div class="wall-empty">loading...</div>'

    fetch(SITE.wall.api + '?side=' + side)
      .then(function(r) { return r.json() })
      .then(function(data) {
        if (loaded != side) return
        entries = data.entries || []
        show()
      })
      .catch(function() {
        if (loaded != side) return
        list.innerHTML = '<div class="wall-empty">couldnt load it rn</div>'
      })
  }

  bodyBox.addEventListener('keydown', function(e) {
    if (e.key == 'Enter' && (e.ctrlKey || e.metaKey)) form.requestSubmit()
  })

  form.addEventListener('submit', function(e) {
    e.preventDefault()
    if (send.disabled) return
    send.disabled = true
    say('posting...')
    save('wall_name', nameBox.value.trim())
    var side = herSide ? 'her' : 'me'

    fetch(SITE.wall.api, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: nameBox.value,
        body: bodyBox.value,
        side: side,
        website: document.getElementById('wall-web').value,
        key: getSaved('wall_key') || '',
      }),
    })
      .then(function(r) { return r.json() })
      .then(function(data) {
        if (data.error) {
          say(data.error, true)
          return
        }
        if (data.entry && side == loaded) {
          entries.unshift(data.entry)
          show()
        }
        bodyBox.value = ''
        say('posted :)')
      })
      .catch(function() {
        say('something broke try again', true)
      })
      .finally(function() {
        send.disabled = false
      })
  })
}

var discordId = SITE.user.discordUserId
function setDiscordId(id) {
  if (!id || id == discordId) return
  discordId = id
  fetchDiscordPresence()
}

fillSidebar()
fillMain()
initPlayer()
initGallery()
initWall()
initHerWorld()
loadWall()

// lanyard shit
console.log("Lanyard script running")

var activityTimer = null

function activityImage(asset, appId) {
  if (!asset) return null
  if (asset.indexOf('spotify:') == 0) return 'https://i.scdn.co/image/' + asset.slice(8)
  if (asset.indexOf('mp:') == 0) return 'https://media.discordapp.net/' + asset.slice(3)
  return 'https://cdn.discordapp.com/app-assets/' + appId + '/' + asset + '.png'
}

function twoDigits(n) {
  if (n < 10) return '0' + n
  return '' + n
}

function elapsed(ms) {
  if (ms < 0) ms = 0
  var s = Math.floor(ms / 1000)
  var h = Math.floor(s / 3600)
  var m = Math.floor((s % 3600) / 60)
  var sec = s % 60
  if (h > 0) return h + ':' + twoDigits(m) + ':' + twoDigits(sec)
  return twoDigits(m) + ':' + twoDigits(sec)
}

function clean(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function showActivity(act) {
  var box = document.getElementById('discord-activity')
  if (!box) return
  if (activityTimer) {
    clearInterval(activityTimer)
    activityTimer = null
  }
  if (!act) {
    box.innerHTML = ''
    return
  }

  var label = 'activity'
  if (act.type == 0) label = 'Playing'
  if (act.type == 1) label = 'Streaming'
  if (act.type == 2) label = 'Listening to'
  if (act.type == 3) label = 'Watching'

  var bigImg = null
  var smallImg = null
  if (act.assets && act.assets.large_image) bigImg = activityImage(act.assets.large_image, act.application_id)
  if (act.assets && act.assets.small_image) smallImg = activityImage(act.assets.small_image, act.application_id)
  var start = act.timestamps && act.timestamps.start

  var art = ''
  if (bigImg) {
    var small = ''
    if (smallImg) small = '<img class="act-art-sm" src="' + smallImg + '" alt="" onerror="this.remove()" />'
    art = `
        <div class="act-art">
          <img src="${bigImg}" alt="" onerror="this.parentElement.style.display='none'" />
          ${small}
        </div>`
  }

  var details = ''
  if (act.details) details = '<div class="s-handle" style="white-space:normal;font-size:9.5px;color:var(--soft);margin-top:3px">' + clean(act.details) + '</div>'
  var state = ''
  if (act.state) state = '<div class="s-handle" style="white-space:normal;font-size:9.5px;margin-top:2px">' + clean(act.state) + '</div>'
  var time = ''
  if (start) time = '<div class="s-handle" id="act-elapsed" style="margin-top:4px">' + elapsed(Date.now() - start) + ' elapsed</div>'

  box.innerHTML = `
    <div class="section-lbl">${clean(label)}</div>
    <div class="status-box" style="align-items:flex-start;padding:11px 12px">
      ${art}
      <div class="s-info" style="min-width:0;flex:1">
        <div class="s-name" style="font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${clean(act.name || '')}</div>
        ${details}
        ${state}
        ${time}
      </div>
    </div>
  `

  if (start) {
    var el = box.querySelector('#act-elapsed')
    activityTimer = setInterval(function() {
      if (el && el.isConnected) {
        el.textContent = elapsed(Date.now() - start) + ' elapsed'
      } else {
        clearInterval(activityTimer)
        activityTimer = null
      }
    }, 1000)
  }
}

function paintStatus(box, d) {
  if (!box || !d) return
  var status = d.discord_status || 'offline'

  var dot = box.querySelector('.s-dot')
  if (dot) {
    dot.classList.remove('s-online', 's-idle', 's-dnd', 's-offline')
    dot.classList.add('s-' + status)
  }
  var statusText = box.querySelector('.s-status-text')
  if (statusText) {
    statusText.classList.remove('s-online', 's-idle', 's-dnd', 's-offline')
    statusText.classList.add('s-' + status)
    statusText.textContent = status
  }

  var u = d.discord_user || {}
  var displayName = u.global_name || u.username
  var nameEl = box.querySelector('.s-name')
  var handleEl = box.querySelector('.s-handle')
  if (nameEl && displayName) nameEl.textContent = displayName
  if (handleEl && u.username) handleEl.textContent = '@' + u.username

  var clan = u.clan || u.primary_guild
  var nameRow = box.querySelector('.s-name-row')
  if (nameRow) {
    var oldTag = nameRow.querySelector('.s-clan')
    if (oldTag) oldTag.remove()
    if (clan && clan.tag && clan.identity_enabled !== false) {
      var badge = ''
      if (clan.badge && clan.identity_guild_id) {
        badge = '<img src="https://cdn.discordapp.com/clan-badges/' + clan.identity_guild_id + '/' + clan.badge + '.png?size=16" alt="" onerror="this.remove()" />'
      }
      var tag = document.createElement('span')
      tag.className = 's-clan'
      tag.innerHTML = badge + '<span>' + clean(clan.tag) + '</span>'
      nameRow.appendChild(tag)
    }
  }

  var discAv = box.querySelector('.disc-av')
  if (discAv && u.id && u.avatar) {
    var avatarUrl = 'https://cdn.discordapp.com/avatars/' + u.id + '/' + u.avatar + '.png?size=128'
    var img = discAv.querySelector('img.disc-avatar')
    if (!img) {
      var svg = discAv.querySelector('svg')
      if (svg) svg.remove()
      img = document.createElement('img')
      img.className = 'disc-avatar'
      img.alt = displayName || ''
      img.onerror = function() { this.remove() }
      discAv.appendChild(img)
    }
    if (img.src != avatarUrl) img.src = avatarUrl
  }
}

async function lanyard(id) {
  if (!id) return null
  try {
    var res = await fetch('https://api.lanyard.rest/v1/users/' + id)
    var data = await res.json()
    if (data && data.success && data.data) return data.data
    return null
  } catch (err) {
    console.log("Lanyard fetch failed", id, err)
    return null
  }
}

async function fetchDiscordPresence() {
  var d = await lanyard(discordId)
  if (!d) return
  paintStatus(document.getElementById('status-primary'), d)

  var act = null
  var acts = d.activities || []
  for (var i = 0; i < acts.length; i++) {
    if (acts[i].type != 4) {
      act = acts[i]
      break
    }
  }
  showActivity(act)
}

async function fetchAltPresences() {
  var boxes = document.querySelectorAll('.alt-box')
  for (var i = 0; i < boxes.length; i++) {
    var d = await lanyard(boxes[i].dataset.uid)
    if (d) paintStatus(boxes[i], d)
  }
  layoutStack()
}

var peek = 7
var gap = 10
var stackOpen = false

// measure it bc the height moves w fonts n long names
function layoutStack() {
  var stack = document.getElementById('acct-stack')
  if (!stack) return
  var main = document.getElementById('status-primary')
  var alts = stack.querySelectorAll('.alt-box')
  if (!main || alts.length == 0) return

  var h = main.offsetHeight
  for (var i = 0; i < alts.length; i++) {
    var n = i + 1
    if (stackOpen) {
      alts[i].style.transform = 'translateY(' + (n * (h + gap)) + 'px) scale(1)'
    } else {
      alts[i].style.transform = 'translateY(' + (n * peek) + 'px) scale(' + (1 - n * 0.03).toFixed(3) + ')'
    }
  }
  if (stackOpen) stack.style.height = (h + alts.length * (h + gap)) + 'px'
  else stack.style.height = (h + alts.length * peek) + 'px'
}

function initAlts() {
  var stack = document.getElementById('acct-stack')
  if (!stack || !stack.querySelector('.alt-box')) return

  function toggleStack() {
    if (document.body.classList.contains('princess-mode')) return
    stackOpen = !stackOpen
    if (stackOpen) {
      stack.classList.add('open')
      stack.setAttribute('aria-expanded', 'true')
    } else {
      stack.classList.remove('open')
      stack.setAttribute('aria-expanded', 'false')
    }
    layoutStack()
  }

  stack.addEventListener('click', toggleStack)
  stack.addEventListener('keydown', function(e) {
    if (e.code == 'Enter' || e.code == 'Space') {
      e.preventDefault()
      toggleStack()
    }
  })
  window.addEventListener('resize', layoutStack)
  layoutStack()
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutStack)
}

function bootLanyard() {
  initAlts()
  fetchDiscordPresence()
  fetchAltPresences()
  setInterval(fetchDiscordPresence, 15000)
  setInterval(fetchAltPresences, 30000)
}

if (document.readyState == 'loading') document.addEventListener('DOMContentLoaded', bootLanyard)
else bootLanyard()

var intro = document.getElementById('intro')
var introGone = false

function closeIntro() {
  if (introGone) return
  introGone = true
  intro.classList.add('hide')
  document.body.classList.remove('intro-active')

  // msuciccccc
  if (window.__playerAudio) {
    window.__playerAudio.play().catch(function() {})
  }

  setTimeout(function() {
    intro.remove()
  }, 2700)
}

if (intro) {
  requestAnimationFrame(function() {
    requestAnimationFrame(function() {
      intro.classList.add('ready')
    })
  })
  intro.addEventListener('click', closeIntro, { once: true })
  intro.setAttribute('tabindex', '0')
  intro.addEventListener('keydown', function(e) {
    if (e.code == 'Enter' || e.code == 'Space') {
      e.preventDefault()
      closeIntro()
    }
  })
}
