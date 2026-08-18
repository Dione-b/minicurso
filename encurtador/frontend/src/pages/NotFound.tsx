import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center gap-4">
      <h1 className="text-6xl font-bold">404</h1>
      <p className="text-slate-400">Página não encontrada</p>
      <Link to="/" className="text-blue-400 hover:underline">
        Voltar para o início
      </Link>
    </main>
  )
}