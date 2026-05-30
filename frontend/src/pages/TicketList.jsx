import { useEffect, useState } from 'react'
import { getTickets } from '../api'

const statusStyle = {
  Pending: 'bg-amber-100 text-amber-700',
  Routed: 'bg-emerald-100 text-emerald-700',
}

export default function TicketList() {
  const [tickets, setTickets] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    getTickets()
      .then((data) => setTickets(data.tickets || []))
      .catch((err) => setError(err.message))
  }, [])

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500">Saved tickets from completed upload workflows.</p>
      {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}
      {tickets.length === 0 && !error && (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          No tickets yet. Complete an upload workflow to create one.
        </p>
      )}
      <div className="grid gap-4">
        {tickets.map((t) => (
          <div key={t.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-indigo-600">{t.id}</p>
                <p className="mt-1 text-xs text-slate-400">{new Date(t.timestamp).toLocaleString()}</p>
              </div>
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusStyle[t.status] || statusStyle.Pending}`}>
                {t.status}
              </span>
            </div>
            <p className="mt-3 text-sm text-slate-600 line-clamp-2">{t.transcript}</p>
            {t.analysis && (
              <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-slate-400">Customer</dt>
                  <dd className="font-medium text-slate-800">{t.analysis.customer_name}</dd>
                </div>
                <div>
                  <dt className="text-slate-400">Issue</dt>
                  <dd className="font-medium capitalize text-slate-800">{t.analysis.issue_type}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-slate-400">Summary</dt>
                  <dd className="text-slate-700">{t.analysis.summary}</dd>
                </div>
              </dl>
            )}
            {t.routing && (
              <p className="mt-3 text-sm">
                <span className="font-medium text-slate-700">Department:</span>{' '}
                <span className="text-indigo-700">{t.routing.department}</span>
                {t.routing.priority && (
                  <span className="ml-3 text-slate-500">Priority: {t.routing.priority}</span>
                )}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
