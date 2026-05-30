export default function UploadProgress({ phase, uploadPercent }) {
  const label =
    phase === 'uploading' ? 'Uploading audio...' :
    phase === 'transcribing' ? 'Transcribing with Whisper...' : ''

  if (!label) return null

  const indeterminate = phase === 'transcribing'

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-2 flex justify-between text-sm">
        <span className="font-medium text-slate-700">{label}</span>
        {!indeterminate && <span className="text-slate-500">{uploadPercent}%</span>}
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        {indeterminate ? (
          <div className="h-full w-full animate-pulse rounded-full bg-indigo-500" />
        ) : (
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${uploadPercent}%` }}
          />
        )}
      </div>
      {indeterminate && (
        <p className="mt-2 text-xs text-slate-400">First run may take longer while the Whisper model loads.</p>
      )}
    </div>
  )
}
