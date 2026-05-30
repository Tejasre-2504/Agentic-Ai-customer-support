import { useRef, useState } from 'react'

const MAX_MB = 25

export default function AudioUploader({ onUpload, disabled }) {
  const inputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [dragOver, setDragOver] = useState(false)

  const pickFile = (f) => {
    if (!f) return
    if (f.size > MAX_MB * 1024 * 1024) {
      alert(`File must be under ${MAX_MB}MB`)
      return
    }
    setFile(f)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    pickFile(e.dataTransfer.files?.[0])
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (file && onUpload) onUpload(file)
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
      <label
        htmlFor="audio"
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed py-12 transition ${
          dragOver ? 'border-indigo-500 bg-indigo-50/50' : 'border-slate-300 bg-slate-50 hover:border-indigo-400 hover:bg-indigo-50/50'
        }`}
      >
        <svg className="mb-3 h-10 w-10 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
        </svg>
        <span className="text-sm font-medium text-slate-600">
          {file ? file.name : 'Drop audio file or click to browse'}
        </span>
        <span className="mt-1 text-xs text-slate-400">MP3, WAV, M4A, OGG — max {MAX_MB}MB</span>
        <input
          ref={inputRef}
          id="audio"
          type="file"
          accept="audio/*"
          className="hidden"
          disabled={disabled}
          onChange={(e) => pickFile(e.target.files?.[0])}
        />
      </label>
      {file && !disabled && (
        <button
          type="button"
          onClick={() => { setFile(null); if (inputRef.current) inputRef.current.value = '' }}
          className="mt-2 text-xs text-slate-500 hover:text-slate-700"
        >
          Clear file
        </button>
      )}
      <button
        type="submit"
        disabled={!file || disabled}
        className="mt-6 w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {disabled ? 'Processing...' : 'Upload & Transcribe'}
      </button>
    </form>
  )
}
