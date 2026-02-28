"use client"

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function SupportPage() {
  const [userId, setUserId] = useState<string | null>(null)
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)

  useEffect(()=>{ fetch('/api/auth/me').then(r=>r.json()).then(u=>setUserId(u?.id||null)) },[])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!message) return setMsg('Enter a message')
    setLoading(true); setMsg(null)
    try {
      const res = await fetch('/api/support', {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ userId, message: (subject? subject + ': ' : '') + message }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed')
      setMsg('Message sent')
      setSubject(''); setMessage('')
      setTimeout(()=>router.push('/dashboard'), 400)
    } catch (err: any) { setMsg(err.message || 'Error') }
    finally { setLoading(false) }
  }

  return (
    <main className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Support</h1>

      <section className="space-y-4">
        <p className="text-sm text-gray-600">Start a conversation with our support team.</p>

        <form className="space-y-3" onSubmit={handleSubmit}>
          <div>
            <label className="block mb-1">Subject</label>
            <input value={subject} onChange={e=>setSubject(e.target.value)} type="text" className="w-full p-2 border rounded" />
          </div>
          <div>
            <label className="block mb-1">Message</label>
            <textarea value={message} onChange={e=>setMessage(e.target.value)} rows={6} className="w-full p-2 border rounded" />
          </div>
          <div className="flex items-center gap-3">
            <button disabled={loading} type="submit" className="px-4 py-2 bg-sky-600 text-white rounded">{loading? 'Sending...':'Send'}</button>
            {msg && <div className="text-sm text-gray-700">{msg}</div>}
          </div>
        </form>
      </section>
    </main>
  )
}
