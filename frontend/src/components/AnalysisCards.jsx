const urgencyStyle = {
  low: 'bg-slate-100 text-slate-700',
  medium: 'bg-amber-100 text-amber-700',
  high: 'bg-red-100 text-red-700',
}

export default function AnalysisCards({ data }) {
  if (!data) return null

  const pct = Math.round((data.confidence_score ?? 0) * 100)

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="font-semibold text-indigo-900">AI Analysis</h3>
            <p className="mt-2 text-sm leading-relaxed text-indigo-800">{data.summary}</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-medium uppercase tracking-wide text-indigo-600">Confidence</p>
            <p className="text-2xl font-bold text-indigo-900">{pct}%</p>
          </div>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-indigo-200">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card label="Customer" value={data.customer_name} />
        <Card label="Issue Type" value={data.issue_type} capitalize />
        <Card label="Product / Service" value={data.product_or_service} />
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Urgency</p>
          <span className={`mt-2 inline-block rounded-full px-3 py-1 text-sm font-medium capitalize ${urgencyStyle[data.urgency] || urgencyStyle.medium}`}>
            {data.urgency}
          </span>
        </div>
      </div>
    </div>
  )
}

function Card({ label, value, capitalize }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
      <p className={`mt-1 font-medium text-slate-800 ${capitalize ? 'capitalize' : ''}`}>{value}</p>
    </div>
  )
}
