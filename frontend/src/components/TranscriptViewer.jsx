function formatTime(seconds) {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

export default function TranscriptViewer({ data }) {
  if (!data) return null

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6">
        <h3 className="font-semibold text-emerald-800">Transcription Complete</h3>
        <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-slate-500">Filename</dt>
            <dd className="font-medium text-slate-800">{data.filename}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Language</dt>
            <dd className="font-medium text-slate-800">{data.language}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Duration</dt>
            <dd className="font-medium text-slate-800">{data.duration_seconds}s</dd>
          </div>
        </dl>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h4 className="mb-3 font-semibold text-slate-800">Full Transcript</h4>
        <p className="whitespace-pre-wrap leading-relaxed text-slate-700">{data.transcript}</p>
      </div>

      {data.segments?.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h4 className="mb-3 font-semibold text-slate-800">Segments</h4>
          <ul className="max-h-64 space-y-2 overflow-y-auto text-sm">
            {data.segments.map((seg, i) => (
              <li key={i} className="flex gap-3 rounded-lg bg-slate-50 px-3 py-2">
                <span className="shrink-0 font-mono text-xs text-slate-400">
                  {formatTime(seg.start)} – {formatTime(seg.end)}
                </span>
                <span className="text-slate-700">{seg.text}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
