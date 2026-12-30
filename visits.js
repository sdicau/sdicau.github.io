/* SDIT Lab. Public site identifiers only. Leave either blank to disable that service. */
;(() => {
  'use strict'
  const gaId = ''
  const goatCode = ''
  const allowedHosts = ['sdicau.github.io', 'sdit.cau.ac.kr']
  if (!allowedHosts.includes(location.hostname) || window.self !== window.top) return

  const counter = document.querySelector('footer .visitors')
  const optedOut = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1'
  const load = (src, attrs = {}) => {
    const script = document.createElement('script')
    script.async = true
    script.referrerPolicy = 'strict-origin'
    script.src = src
    for (const [name, value] of Object.entries(attrs)) script.setAttribute(name, value)
    document.head.appendChild(script)
  }

  function googleAnalytics() {
    if (optedOut || !/^G-[A-Z0-9]{6,20}$/.test(gaId)) return
    const queue = window.dataLayer = window.dataLayer || []
    function tag() { queue.push(arguments) }
    tag('consent', 'default', {
      ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
      analytics_storage: 'denied'
    })
    tag('js', new Date())
    tag('config', gaId, {
      allow_google_signals: false, allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname
    })
    load('https://www.googletagmanager.com/gtag/js?id=' + gaId)
  }

  // GoatCounter deduplicates per path within a session. Use one path for the
  // entire site per Seoul date so a tour of several pages counts as one visit.
  const kstDay = () => new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10)
  const visitPath = day => '/visits/' + day
  function goatCounter() {
    if (!/^[a-z0-9][a-z0-9-]{0,61}[a-z0-9]$/.test(goatCode)) return
    const host = 'https://' + goatCode + '.goatcounter.com'
    if (!optedOut) {
      window.goatcounter = {
        no_events: true, path: () => visitPath(kstDay()),
        title: 'SDIT Lab', referrer: ''
      }
      load('https://gc.zgo.at/count.js', {'data-goatcounter': host + '/count'})
    }
    if (!counter) return

    async function readCount(path, signal) {
      const result = await fetch(host + '/counter/' + encodeURIComponent(path) + '.json', {
        credentials: 'omit', referrerPolicy: 'no-referrer', signal
      })
      if (!result.ok) throw new Error('Statistics unavailable')
      const {count} = await result.json()
      const raw = String(count)
      if (!/^(?:\d+|\d{1,3}(?:[.,\s\u2009\u202f]\d{3})+)$/.test(raw)) throw new Error('Invalid count')
      const value = Number(raw.replace(/\D/g, ''))
      if (!Number.isSafeInteger(value)) throw new Error('Invalid number')
      return value
    }

    let day = kstDay()
    let pending, retryTimer, retries = 0
    async function render() {
      const current = day
      const controller = new AbortController()
      pending = controller
      const timeout = setTimeout(() => controller.abort(), 8000)
      try {
        const [today, total] = await Promise.all([
          readCount(visitPath(current), controller.signal), readCount('TOTAL', controller.signal)
        ])
        if (current !== kstDay() || pending !== controller) return
        if (today > total) throw new Error('Stale counter')
        counter.querySelector('[data-today]').textContent = today.toLocaleString('en-US')
        counter.querySelector('[data-total]').textContent = total.toLocaleString('en-US')
        counter.hidden = false
      } catch {
        // The first hit of the day may not yet be available. Never invent values.
        if (pending === controller && retries++ < 2) {
          retryTimer = setTimeout(render, retries === 1 ? 15000 : 60000)
        }
      } finally {
        clearTimeout(timeout)
      }
    }

    let midnight
    function checkDay() {
      const now = kstDay()
      if (day !== now) {
        day = now
        counter.hidden = true
        pending?.abort()
        clearTimeout(retryTimer)
        retries = 0
        render()
      }
      clearTimeout(midnight)
      const tomorrow = Date.parse(now + 'T00:00:00+09:00') + 86400000
      midnight = setTimeout(checkDay, Math.max(1000, tomorrow - Date.now() + 100))
    }
    checkDay()
    window.addEventListener('pageshow', checkDay)
    document.addEventListener('visibilitychange', checkDay)
    render()
  }

  function start() {
    googleAnalytics()
    goatCounter()
  }
  if (document.prerendering) document.addEventListener('prerenderingchange', start, {once: true})
  else start()
})()
