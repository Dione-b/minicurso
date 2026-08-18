import { useEffect, useState } from 'react'
import toast, { Toaster } from 'react-hot-toast'
import { Link, useParams } from 'react-router-dom'
import { api } from '../lib/api'
import { formatDate } from '../lib/validation'

interface RecentClick {
  id: number
  ip: string
  user_agent: string
  referer: string
  created_at: string
}

interface StatsResponse {
  code: string
  original_url: string
  clicks: number
  is_active: boolean
  created_at: string
  expires_at: string
  recent_clicks: RecentClick[]
}

export default function Stats() {
  const { code } = useParams<{ code: string }>()
  const [stats, setStats] = useState<StatsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get<StatsResponse>(`/stats/${code}`)
      .then((res) => setStats(res.data))
      .catch((err) => {
        const msg = err.response?.data?.error ?? 'Erro ao carregar estatísticas'
        setError(msg)
        toast.error(msg)
      })
      .finally(() => setLoading(false))
  }, [code])

  return (
    <main className="flex min-h-screen flex-col items-center gap-6 bg-slate-950 px-4 py-12 text-white">
      <Toaster position="top-center" />
      <div className="text-center">
        <h1 className="text-3xl font-bold">
          Estatísticas de <span className="font-mono text-blue-400">{code}</span>
        </h1>
        <Link to="/" className="mt-2 inline-block text-sm text-blue-400 hover:underline">
          ← Voltar
        </Link>
      </div>

      {loading && <p className="text-slate-400">Carregando...</p>}

      {error && (
        <div className="rounded-lg border border-red-800 bg-red-950/50 px-6 py-4 text-red-300">
          {error}
        </div>
      )}

      {stats && (
        <>
          <div className="flex w-full max-w-2xl items-center justify-between gap-6 rounded-lg border border-slate-700 bg-slate-900 p-6">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-400">Total de cliques</p>
              <p className="mt-1 text-6xl font-bold text-blue-500">{stats.clicks}</p>
            </div>
            <div className="text-right text-sm text-slate-300">
              <p>
                <span className="text-slate-500">Criado em:</span> {formatDate(stats.created_at)}
              </p>
              <p className="mt-1 max-w-[280px] truncate">
                <span className="text-slate-500">Link:</span>{' '}
                <a
                  href={stats.original_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-400 hover:underline"
                >
                  {stats.original_url}
                </a>
              </p>
              <p className="mt-1">
                <span className="text-slate-500">Status:</span>{' '}
                {stats.is_active ? (
                  <span className="text-green-400">ativo</span>
                ) : (
                  <span className="text-red-400">desativado</span>
                )}
              </p>
              {stats.expires_at && (
                <p className="mt-1">
                  <span className="text-slate-500">Expira em:</span> {formatDate(stats.expires_at)}
                </p>
              )}
            </div>
          </div>

          <div className="w-full max-w-2xl overflow-hidden rounded-lg border border-slate-700">
            <h2 className="bg-slate-900 px-4 py-3 text-sm font-semibold text-slate-200">
              Últimos cliques
            </h2>
            {stats.recent_clicks.length === 0 ? (
              <p className="bg-slate-950 px-4 py-6 text-center text-sm text-slate-500">
                Nenhum clique ainda — compartilhe o link!
              </p>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-slate-900 text-left text-xs uppercase tracking-wide text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Data</th>
                    <th className="px-4 py-3">IP</th>
                    <th className="px-4 py-3">Referer</th>
                    <th className="px-4 py-3">Navegador</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 bg-slate-950">
                  {stats.recent_clicks.map((click) => (
                    <tr key={click.id}>
                      <td className="px-4 py-3 text-slate-300">{click.created_at}</td>
                      <td className="px-4 py-3 font-mono text-slate-300">{click.ip}</td>
                      <td className="max-w-[160px] truncate px-4 py-3 text-slate-400">
                        {click.referer || '—'}
                      </td>
                      <td className="max-w-[200px] truncate px-4 py-3 text-slate-400">
                        {click.user_agent || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </main>
  )
}