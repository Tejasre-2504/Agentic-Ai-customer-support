import { useEffect, useMemo, useState } from 'react'

import { uploadAudio, analyzeTranscript, routeIssue, createTicket } from '../api'
import AudioUploader from '../components/AudioUploader'
import UploadProgress from '../components/UploadProgress'
import TranscriptViewer from '../components/TranscriptViewer'
import AnalysisCards from '../components/AnalysisCards'

export default function UploadAudio() {
  const [result, setResult] = useState(null)
  const [analysis, setAnalysis] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [analysisError, setAnalysisError] = useState(null)
  const [routing, setRouting] = useState(null)
  const [routingError, setRoutingError] = useState(null)
  const [routingPhase, setRoutingPhase] = useState('idle')
  const [ticketSaved, setTicketSaved] = useState(false)

  const [phase, setPhase] = useState(null)
  const [uploadPercent, setUploadPercent] = useState(0)
  const [error, setError] = useState(null)

  const busy = phase === 'uploading' || phase === 'transcribing'

  const priorityBadgeClass = useMemo(() => {
    const p = routing?.priority
    if (!p) return 'bg-slate-100 text-slate-700'
    if (p === 'Low') return 'bg-slate-100 text-slate-700'
    if (p === 'Medium') return 'bg-violet-100 text-violet-700'
    if (p === 'High') return 'bg-amber-100 text-amber-700'
    if (p === 'Critical') return 'bg-red-100 text-red-700'
    return 'bg-slate-100 text-slate-700'
  }, [routing?.priority])

  useEffect(() => {
    // Automatically route immediately after analysis is available.
    const run = async () => {
      if (!analysis) return

      // Avoid re-routing if we already routed for this analysis object.
      // Demo-friendly: simple check by presence of routing.
      if (routing) return

      setRoutingPhase('routing')
      setRoutingError(null)
      try {
        const payload = {
          customer_name: analysis.customer_name,
          issue_type: analysis.issue_type,
          urgency: analysis.urgency,
          product_or_service: analysis.product_or_service,
          summary: analysis.summary,
          confidence_score: analysis.confidence_score,
        }

        const routed = await routeIssue(payload)
        setRouting(routed)
      } catch (err) {
        setRoutingError(err.message || 'Routing failed')
      } finally {
        setRoutingPhase('done')
      }
    }

    run()
  }, [analysis, routing])

  useEffect(() => {
    if (!result?.transcript || !analysis || !routing || ticketSaved) return
    const status = routing.routing_status === 'routed' ? 'Routed' : 'Pending'
    createTicket({
      transcript: result.transcript,
      analysis,
      routing,
      status,
    })
      .then(() => setTicketSaved(true))
      .catch(() => {})
  }, [result, analysis, routing, ticketSaved])

  const handleUpload = async (file) => {
    setResult(null)
    setAnalysis(null)
    setAnalysisError(null)
    setRouting(null)
    setRoutingError(null)
    setRoutingPhase('idle')
    setTicketSaved(false)
    setError(null)
    setUploadPercent(0)
    setPhase('uploading')

    try {
      const data = await uploadAudio(file, {
        onUploadProgress: (pct) => {
          setUploadPercent(pct)
          if (pct >= 100) setPhase('transcribing')
        },
      })
      setResult(data)
      setPhase('done')
    } catch (err) {
      setError(err.message || 'Upload failed. Ensure the backend is running on port 8000.')
      setPhase(null)
    }
  }

  const handleAnalyze = async () => {
    if (!result?.transcript) return
    setAnalyzing(true)
    setAnalysisError(null)
    setRouting(null)
    setRoutingError(null)
    setRoutingPhase('idle')
    setTicketSaved(false)
    try {
      const data = await analyzeTranscript(result.transcript)
      setAnalysis(data)
    } catch (err) {
      setAnalysisError(err.message || 'Analysis failed. Check GROQ_API_KEY in backend .env')
    } finally {
      setAnalyzing(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <p className="text-sm text-slate-500">
        Upload a local audio file. Whisper transcribes it on the server and returns the transcript.
      </p>
      <AudioUploader onUpload={handleUpload} disabled={busy} />
      <UploadProgress phase={phase === 'done' ? null : phase} uploadPercent={uploadPercent} />
      {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}
      {result && (
        <>
          <TranscriptViewer data={result} />
          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={analyzing || !result.transcript}
              className="rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {analyzing ? 'Analyzing...' : 'Analyze with AI'}
            </button>
          </div>
          {analysisError && (
            <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{analysisError}</p>
          )}
          {analysis && <AnalysisCards data={analysis} />}

          {/* Routing demo UI (lightweight, no redesign) */}
          {analysis && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-500">Routing status</p>
                  <p className="mt-1 text-lg font-semibold text-slate-800">
                    {routingPhase === 'routing'
                      ? 'Routing in progress...'
                      : routing?.routing_status === 'routed'
                        ? 'Routed'
                        : 'Pending'}
                  </p>
                </div>
                <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${priorityBadgeClass}`}>
                  {routing?.priority ? `Priority: ${routing.priority}` : 'Priority: —'}
                </span>
              </div>

              {routingError && (
                <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{routingError}</p>
              )}

              {routing && (
                <>
                  <div className="text-sm text-slate-700">
                    <span className="font-medium text-indigo-700">Assigned Department:</span>{' '}
                    <span className="font-semibold">{routing.department}</span>
                  </div>

                  <div className="text-sm text-slate-600">
                    <span className="font-medium text-slate-700">Routing explanation:</span> {routing.routing_reason}
                  </div>

                  <div className="text-xs text-slate-400">
                    Confidence: —
                  </div>
                </>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}

