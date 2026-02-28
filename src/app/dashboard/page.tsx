"use client"

import React, { useEffect, useState } from 'react'
import Link from 'next/link'

export default function DashboardPage() {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<{ balance: number; investments: number; loans: number; cards: number } | null>(null)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true); setErr(null)
    fetch('/api/user/overview')
      .then(r => r.json())
      .then(d => {
        if (d.error) throw new Error(d.error)
        setData({ balance: Number(d.balance || 0), investments: d.investments || 0, loans: d.loans || 0, cards: d.cards || 0 })
      })
      .catch(e => setErr(e.message || 'Failed to load'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    let unsub = () => { }
    try {
      // dynamic import of helper to keep server builds clean
      const mod = require('@/lib/overviewChannel')
      if (mod && typeof mod.subscribe === 'function') {
        unsub = mod.subscribe((m: { delta: number }) => {
          setData(prev => prev ? { ...prev, balance: Number(prev.balance) + Number(m.delta) } : prev)
        })
      }
    } catch (e) {
      // fallback: no-op
    }
    return () => { try { unsub() } catch { } }
  }, [])

  return (
    <main className="p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-semibold mb-4">Dashboard</h1>

        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <div className="p-4 border rounded">
            <div className="text-sm">Balance</div>
            <div className="text-2xl font-bold">{loading ? '—' : data ? `$${data.balance.toFixed(2)}` : 'N/A'}</div>
          </div>
          <div className="p-4 border rounded">Investments: <strong>{loading ? '—' : data ? data.investments : 'N/A'}</strong></div>
          <div className="p-4 border rounded">Loans: <strong>{loading ? '—' : data ? data.loans : 'N/A'}</strong></div>
          <div className="p-4 border rounded">Cards: <strong>{loading ? '—' : data ? `${data.cards} active` : 'N/A'}</strong></div>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Link href="/dashboard/add-money" className="block p-4 bg-sky-600 text-white text-center rounded">Add Money</Link>
          <Link href="/dashboard/withdraw" className="block p-4 bg-amber-500 text-white text-center rounded">Withdraw</Link>
          <Link href="/dashboard/transfer" className="block p-4 bg-green-600 text-white text-center rounded">Transfer</Link>
        </section>

        <section className="mt-6">
          <h2 className="text-lg font-medium mb-2">Support</h2>
          <Link href="/dashboard/support" className="text-sky-600">Open support chat</Link>
        </section>

        {err && <div className="mt-4 text-sm text-red-600">{err}</div>}
      </div>
    </main>
  )
}
