import { Toaster } from 'react-hot-toast'
import LinkDashboard from '../components/LinkDashboard'
import UrlForm from '../components/UrlForm'

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-slate-950 px-4 text-white">
      <Toaster position="top-center" />
      <div className="text-center">
        <h1 className="text-5xl font-bold tracking-tight">
          Link<span className="text-blue-500">Cut</span>
        </h1>
        <p className="mt-2 text-slate-400">
          Cole sua URL gigante e receba um link curto em segundos
        </p>
      </div>
      <UrlForm />
      <LinkDashboard />
    </main>
  )
}