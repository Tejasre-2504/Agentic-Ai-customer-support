import { useLocation } from 'react-router-dom'

const titles = {
  '/': 'Dashboard',
  '/upload': 'Upload Audio',
  '/tickets': 'Ticket List',
  '/routing': 'Routing Status',
}

export default function Navbar() {
  const { pathname } = useLocation()
  const title = titles[pathname] || 'Agentic CS'

  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
      <h1 className="text-lg font-semibold text-slate-800">{title}</h1>
      <div className="flex items-center gap-4">
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">API Online</span>
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-sm font-medium text-indigo-700">
          A
        </div>
      </div>
    </header>
  )
}
