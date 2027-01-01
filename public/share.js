/*
 * AYSAH INDUSTRIES – "Share" button (Sangiza)
 * A round button on every page that shares the web app's link only.
 *  - In the Pi Browser: opens Pi's own share dialog.
 *  - On phones with a share menu: opens the phone's share menu.
 *  - Otherwise: shows the link with a Copy button (and WhatsApp/Facebook/Telegram outside the Pi Browser).
 * Colours follow the admin's "Main colour" and "Accent colour".
 */
(function () {
  if (window.__aysahShare) return
  window.__aysahShare = true

  var inPi = /PiBrowser/i.test(navigator.userAgent || '') || /\.pinet\.com$/i.test(location.hostname)
  // Share the app's home address only (Mainnet or Testnet, whichever the visitor is on).
  var appUrl = location.origin + location.pathname.replace(/index\.html$/, '')

  function lang() {
    try { return localStorage.getItem('aysah_lang') === 'en' ? 'en' : 'rw' } catch (e) { return 'rw' }
  }
  var T = {
    rw: { btn: 'Sangiza', title: 'Sangiza AYSAH INDUSTRIES', msg: "Reba imodoka za AYSAH INDUSTRIES LTD, wishyure ukoresheje Pi: ", copy: 'Koporora link', copied: 'Byakoporowe ✓', close: 'Funga', hint: 'Ohereza iyi link ku nshuti zawe.' },
    en: { btn: 'Share', title: 'Share AYSAH INDUSTRIES', msg: 'See the vehicles of AYSAH INDUSTRIES LTD and pay with Pi: ', copy: 'Copy link', copied: 'Copied ✓', close: 'Close', hint: 'Send this link to your friends.' },
  }
  function t(k) { return T[lang()][k] }

  var css = [
    '.ay-share-btn{position:fixed;right:16px;bottom:24px;z-index:95;display:flex;align-items:center;gap:8px;border:0;border-radius:99px;',
    'padding:12px 16px;background:var(--ink,#111827);color:#fff;font:700 14px/1 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;',
    'box-shadow:0 8px 24px rgba(0,0,0,.25);cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.ay-share-btn svg{width:20px;height:20px;color:var(--gold,#e3a33d)}',
    '.ay-share-btn:active{transform:scale(.96)}',
    '@media (max-width:768px){.ay-share-btn{bottom:88px;padding:12px}.ay-share-btn span{display:none}}',
    '.ay-share-bg{position:fixed;inset:0;z-index:130;background:rgba(17,24,39,.55);display:flex;align-items:flex-end;justify-content:center}',
    '.ay-share-box{background:#fff;color:#111827;width:min(460px,100%);border-radius:20px 20px 0 0;padding:22px 20px calc(20px + env(safe-area-inset-bottom));',
    'font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;animation:ayUp .2s ease}',
    '@media (min-width:769px){.ay-share-bg{align-items:center}.ay-share-box{border-radius:18px}}',
    '@keyframes ayUp{from{transform:translateY(30px);opacity:.5}to{transform:none;opacity:1}}',
    '.ay-share-box h3{margin:0 0 4px;font-size:18px}.ay-share-box p{margin:0 0 14px;color:#6b7280;font-size:14px}',
    '.ay-share-link{display:flex;gap:8px;align-items:center;border:1px solid #e5e1da;border-radius:12px;padding:6px 6px 6px 12px;margin-bottom:14px}',
    '.ay-share-link input{flex:1;border:0;outline:0;font:14px system-ui,sans-serif;color:#111827;min-width:0;background:transparent}',
    '.ay-share-link button,.ay-share-close{border:0;border-radius:9px;padding:10px 14px;font:700 14px system-ui,sans-serif;cursor:pointer}',
    '.ay-share-link button{background:var(--ink,#111827);color:#fff;white-space:nowrap}',
    '.ay-share-apps{display:flex;gap:10px;margin-bottom:14px;flex-wrap:wrap}',
    '.ay-share-apps a{flex:1;min-width:90px;text-align:center;text-decoration:none;color:#fff;font:700 13px system-ui,sans-serif;padding:11px 8px;border-radius:10px}',
    '.ay-share-close{width:100%;background:#f3f4f6;color:#111827}',
  ].join('')

  var icon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>'

  function copy(text, btn) {
    function done() { btn.textContent = t('copied'); setTimeout(function () { btn.textContent = t('copy') }, 2000) }
    try {
      navigator.clipboard.writeText(text).then(done, fallback)
    } catch (e) { fallback() }
    function fallback() {
      var i = document.createElement('textarea'); i.value = text; document.body.appendChild(i); i.select()
      try { document.execCommand('copy'); done() } catch (e) { /* user can copy by hand */ }
      document.body.removeChild(i)
    }
  }

  function openBox() {
    var bg = document.createElement('div'); bg.className = 'ay-share-bg'
    var enc = encodeURIComponent, msg = t('msg') + appUrl
    var apps = inPi ? '' :
      '<div class="ay-share-apps">' +
      '<a style="background:#25D366" target="_blank" rel="noopener" href="https://wa.me/?text=' + enc(msg) + '">WhatsApp</a>' +
      '<a style="background:#1877F2" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=' + enc(appUrl) + '">Facebook</a>' +
      '<a style="background:#229ED9" target="_blank" rel="noopener" href="https://t.me/share/url?url=' + enc(appUrl) + '&text=' + enc(t('msg')) + '">Telegram</a>' +
      '</div>'
    bg.innerHTML = '<div class="ay-share-box" role="dialog" aria-label="' + t('title') + '">' +
      '<h3>' + t('title') + '</h3><p>' + t('hint') + '</p>' +
      '<div class="ay-share-link"><input readonly value="' + appUrl + '"><button type="button">' + t('copy') + '</button></div>' +
      apps + '<button type="button" class="ay-share-close">' + t('close') + '</button></div>'
    document.body.appendChild(bg)
    var box = bg.firstChild
    box.querySelector('.ay-share-link button').onclick = function () { copy(appUrl, this) }
    box.querySelector('.ay-share-link input').onclick = function () { this.select() }
    box.querySelector('.ay-share-close').onclick = function () { bg.remove() }
    bg.onclick = function (e) { if (e.target === bg) bg.remove() }
  }

  function share() {
    // 1. Pi Browser: Pi's own share dialog
    if (inPi && window.Pi && typeof window.Pi.openShareDialog === 'function') {
      try { window.Pi.openShareDialog(t('title'), t('msg') + appUrl); return } catch (e) {
        try { window.Pi.init({ version: '2.0', sandbox: false }); window.Pi.openShareDialog(t('title'), t('msg') + appUrl); return } catch (e2) { /* fall through */ }
      }
    }
    // 2. Phone share menu
    if (!inPi && navigator.share) {
      navigator.share({ title: 'AYSAH INDUSTRIES LTD', text: t('msg'), url: appUrl }).catch(function () { /* cancelled */ })
      return
    }
    // 3. Link + copy box
    openBox()
  }

  function mount() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st)
    var b = document.createElement('button')
    b.type = 'button'; b.className = 'ay-share-btn'
    b.setAttribute('aria-label', t('btn'))
    b.innerHTML = icon + '<span>' + t('btn') + '</span>'
    b.onclick = share
    document.body.appendChild(b)
    // keep the label in the chosen language
    setInterval(function () { var s = b.querySelector('span'); if (s && s.textContent !== t('btn')) { s.textContent = t('btn'); b.setAttribute('aria-label', t('btn')) } }, 1000)
    // hide on admin pages
    function vis() { b.style.display = /^#\/(admin|staff)/.test(location.hash) ? 'none' : '' }
    window.addEventListener('hashchange', vis); vis()
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount)
  else mount()
})()
