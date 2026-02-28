"use client"

import React, { useEffect, useState } from 'react'

export default function AddMoneyPage() {
  const [userId, setUserId] = useState<string | null>(null)
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState('bank_transfer')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(u => setUserId(u?.id || null))
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId) return setMsg('Not authenticated')
    if (!amount) return setMsg('Enter an amount')
    setLoading(true)
    setMsg(null)
    const amt = Number(amount)
    try {
      const mod = require('@/lib/overviewChannel')
      if (mod && typeof mod.postDelta === 'function') mod.postDelta(amt)
    } catch (e) {
      try { if (typeof window !== 'undefined' && 'BroadcastChannel' in window) { const bc = new BroadcastChannel('kb-overview'); bc.postMessage({ delta: amt }); bc.close() } } catch {}
    }
    try {
      const res = await fetch('/api/user/deposit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, amount: amt, method }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed')
      setMsg('Deposit request created')
      setAmount('')
    } catch (err: any) {
      // revert optimistic update
      try {
        const mod = require('@/lib/overviewChannel')
        if (mod && typeof mod.postDelta === 'function') mod.postDelta(-amt)
        else try { if (typeof window !== 'undefined' && 'BroadcastChannel' in window) { const bc = new BroadcastChannel('kb-overview'); bc.postMessage({ delta: -amt }); bc.close() } } catch {}
      } catch {}
      setMsg(err.message || 'Error')
    } finally {
      // nothing to close here; helper handles cleanup
      setLoading(false)
    }
  }

  return (
    <main className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Add Money</h1>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="block mb-1">Amount</label>
          <input value={amount} onChange={e=>setAmount(e.target.value)} type="number" min="1" placeholder="0.00" className="w-full p-2 border rounded" />
        </div>

        <div>
          <label className="block mb-1">Funding Source</label>
          <select value={method} onChange={e=>setMethod(e.target.value)} className="w-full p-2 border rounded">
            <option value="bank_transfer">Bank transfer</option>
            <option value="debit_card">Debit card</option>
            <option value="crypto">Crypto</option>
          </select>
        </div>

        <div className="flex items-center gap-3">
          <button disabled={loading} type="submit" className="px-4 py-2 bg-sky-600 text-white rounded">{loading? 'Submitting...':'Continue'}</button>
          {msg && <div className="text-sm text-gray-700">{msg}</div>}
        </div>
      </form>
    </main>
  )
}
