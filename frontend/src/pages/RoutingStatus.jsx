import { useEffect, useState } from 'react'
import { getRouteStatus } from '../api'

const mockRoutes = [
  { ticket_id: 'TKT-1001', intent: 'billing_inquiry', confidence: 0.94, routed_to: 'Billing', status: 'routed' },
  { ticket_id: 'TKT-1002', intent: 'technical_support', confidence: 0.88, routed_to: 'Technical', status: 'routed' },
]

export default function RoutingStatus() {
  const [routes, setRoutes] = useState(mockRoutes)

  useEffect(() => {
    getRouteStatus()
      .then((data) => setRoutes(data.routes))
      .catch(() => {})
  }, [])

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500">AI intent classification and department routing results.</p>
      <div className="grid gap-4">
        {routes.map((r) => (
          <div key={r.ticket_id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div>
              <p className="font-medium text-indigo-600">{r.ticket_id}</p>
              <p className="mt-1 text-sm text-slate-600">
                Intent: <span className="font-medium">{r.intent.replace(/_/g, ' ')}</span>
              </p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-slate-800">{(r.confidence * 100).toFixed(0)}%</p>
              <p className="text-xs text-slate-400">confidence</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-slate-700">{r.routed_to}</p>
              <span
                className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                  r.status === 'routed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                }`}
              >
                {r.status.replace('_', ' ')}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
