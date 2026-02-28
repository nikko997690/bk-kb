// Client-side helper for optimistic overview updates.
// Uses BroadcastChannel when available, falls back to localStorage events.

export function postDelta(delta: number) {
  if (typeof window === 'undefined') return
  try {
    if ('BroadcastChannel' in window) {
      const bc = new BroadcastChannel('kb-overview')
      bc.postMessage({ delta })
      bc.close()
      return
    }
  } catch (e) {
    // ignore
  }

  try {
    const key = 'kb-overview'
    const payload = JSON.stringify({ delta, ts: Date.now() })
    localStorage.setItem(key, payload)
    // small cleanup so storage doesn't fill up; other tabs receive the event
    setTimeout(() => {
      try { localStorage.removeItem(key) } catch (e) { }
    }, 500)
  } catch (e) {
    // ignore
  }
}

export function subscribe(cb: (msg: { delta: number }) => void) {
  if (typeof window === 'undefined') return () => { }
  let bc: BroadcastChannel | null = null

  const onStorage = (e: StorageEvent) => {
    if (e.key !== 'kb-overview') return
    try {
      const v = e.newValue
      if (!v) return
      const parsed = JSON.parse(v)
      if (parsed && typeof parsed.delta === 'number') cb({ delta: Number(parsed.delta) })
    } catch (err) { }
  }

  try {
    if ('BroadcastChannel' in window) {
      bc = new BroadcastChannel('kb-overview')
      bc.onmessage = (ev) => {
        try { cb(ev.data) } catch (e) { }
      }
      return () => { try { if (bc) bc.close() } catch { } }
    }
  } catch (e) {
    // ignore
  }

  window.addEventListener('storage', onStorage)
  return () => { window.removeEventListener('storage', onStorage); if (bc) try { bc.close() } catch { } }
}
