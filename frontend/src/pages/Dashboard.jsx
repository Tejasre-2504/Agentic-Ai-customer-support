import { useEffect, useState } from 'react'
import { getDashboard } from '../api'

const fallback = {
  total_tickets: 128,
  open_tickets: 34,
  resolved_today: 12,
  avg_response_time: '2.4h',
  routing_accuracy: '94%',
}

const cards = [
  { key: 'total_tickets', label: 'Total Tickets', color: 'bg-indigo-500' },
  { key: 'open_tickets', label: 'Open Tickets', color: 'bg-amber-500' },
  { key: 'resolved_today', label: 'Resolved Today', color: 'bg-emerald-500' },
  { key: 'avg_response_time', label: 'Avg Response', color: 'bg-sky-500' },
  { key: 'routing_accuracy', label: 'Routing Accuracy', color: 'bg-violet-500' },
]

export default function Dashboard() {
  const [stats, setStats] = useState(fallback)

  useEffect(() => {
    getDashboard().then(setStats).catch(() => {})
  }, [])

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-500">Overview of customer service automation metrics.</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {cards.map(({ key, label, color }) => (
          <div key={key} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className={`mb-3 h-1 w-10 rounded-full ${color}`} />
            <p className="text-2xl font-bold text-slate-800">{stats[key]}</p>
            <p className="mt-1 text-sm text-slate-500">{label}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-semibold text-slate-800">Recent Activity</h2>
          <ul className="space-y-3 text-sm text-slate-600">
            <li className="flex justify-between border-b border-slate-100 pb-2">
              <span>Audio uploaded — TKT-1006</span>
              <span className="text-slate-400">2m ago</span>
            </li>
            <li className="flex justify-between border-b border-slate-100 pb-2">
              <span>Ticket routed to Billing</span>
              <span className="text-slate-400">15m ago</span>
            </li>
            <li className="flex justify-between">
              <span>TKT-1003 resolved</span>
              <span className="text-slate-400">1h ago</span>
            </li>
          </ul>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-semibold text-slate-800">System Status</h2>
          <div className="space-y-3">
            {[
              { name: 'Transcription', status: 'Active', color: 'bg-emerald-100 text-emerald-700' },
              { name: 'Intent Classification', status: 'Phase 3', color: 'bg-amber-100 text-amber-700' },
              { name: 'Auto-Routing', status: 'Phase 3', color: 'bg-amber-100 text-amber-700' },
            ].map(({ name, status, color }) => (
              <div key={name} className="flex items-center justify-between text-sm">
                <span className="text-slate-600">{name}</span>
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${color}`}>{status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
