"use client"

import React, { useEffect, useState } from 'react'

export default function TransferPage() {
  const [userId, setUserId] = useState<string | null>(null)
  const [to, setTo] = useState('')
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)

  useEffect(()=>{ fetch('/api/auth/me').then(r=>r.json()).then(u=>setUserId(u?.id||null)) },[])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId) return setMsg('Not authenticated')
    if (!to || !amount) return setMsg('Enter recipient and amount')
    setLoading(true); setMsg(null)
    const amt = Number(amount)
    try {
      const mod = require('@/lib/overviewChannel')
      if (mod && typeof mod.postDelta === 'function') mod.postDelta(-amt)
    } catch (e) {
      try { if (typeof window !== 'undefined' && 'BroadcastChannel' in window) { const bc = new BroadcastChannel('kb-overview'); bc.postMessage({ delta: -amt }); bc.close() } } catch {}
    }
    try {
      const res = await fetch('/api/user/transfer', {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ userId, to, amount: amt }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed')
      setMsg('Transfer request created')
      setTo(''); setAmount('')
    } catch (err: any) {
      try {
        const mod = require('@/lib/overviewChannel')
        if (mod && typeof mod.postDelta === 'function') mod.postDelta(amt)
        else try { if (typeof window !== 'undefined' && 'BroadcastChannel' in window) { const bc = new BroadcastChannel('kb-overview'); bc.postMessage({ delta: amt }); bc.close() } } catch {}
      } catch {}
      setMsg(err.message || 'Error')
    } finally { setLoading(false) }
  }

  return (
    <main className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Transfer</h1>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="block mb-1">Recipient</label>
          <input value={to} onChange={e=>setTo(e.target.value)} type="text" placeholder="Recipient username or account" className="w-full p-2 border rounded" />
        </div>

        <div>
          <label className="block mb-1">Amount</label>
          <input value={amount} onChange={e=>setAmount(e.target.value)} type="number" min="1" placeholder="0.00" className="w-full p-2 border rounded" />
        </div>

        <div className="flex items-center gap-3">
          <button disabled={loading} type="submit" className="px-4 py-2 bg-green-600 text-white rounded">{loading? 'Sending...':'Send'}</button>
          {msg && <div className="text-sm text-gray-700">{msg}</div>}
        </div>
      </form>
    </main>
  )
}
