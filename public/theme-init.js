;(function () {
  var COOKIE_NAME = 'uucow-theme'
  var STORAGE_KEY = 'uucow-theme'
  var META_COLORS = { light: '#dce4ee', dark: '#151b24' }
  var resolved = null

  try {
    var pairs = document.cookie ? document.cookie.split(';') : []
    for (var i = 0; i < pairs.length; i += 1) {
      var pair = pairs[i]
      var eqIndex = pair.indexOf('=')
      if (eqIndex <= 0) continue
      if (pair.slice(0, eqIndex).trim() !== COOKIE_NAME) continue
      var val = pair.slice(eqIndex + 1).trim()
      if (val === 'dark' || val === 'light') {
        resolved = val
        break
      }
    }
  } catch {
    // 忽略 Cookie 读取受限情况
  }

  if (!resolved) {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved === 'dark' || saved === 'light') {
        resolved = saved
      }
    } catch {
      // 忽略 localStorage 读取异常
    }
  }

  var theme = resolved || 'light'
  document.documentElement.dataset.theme = theme
  var meta = document.querySelector('meta[name="theme-color"]')
  if (meta) {
    meta.setAttribute('content', META_COLORS[theme])
  }
})()
