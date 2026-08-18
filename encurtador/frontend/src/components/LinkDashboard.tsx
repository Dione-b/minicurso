import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { formatDate } from '../lib/validation'
import { useLinkStore } from '../store/useLinkStore'

export default function LinkDashboard() {
  const links = useLinkStore((s) => s.links)
  const deactivateLink = useLinkStore((s) => s.deactivateLink)

  if (links.length === 0) return null

  async function handleDeactivate(code: string) {
    try {
      await api.delete(`/shorten/${code}`)
      deactivateLink(code)
      toast.success('Link desativado')
    } catch (err: any) {
      toast.error(err.response?.data?.error ?? 'Erro ao desativar link')
    }
  }

  return (
    <section className="mt-10 w-full max-w-3xl">
      <h2 className="mb-3 text-lg font-semibold text-slate-200">
        Seus links
      </h2>
      <div className="overflow-hidden rounded-lg border border-slate-700">
        <table className="w-full text-sm">
          <thead className="bg-slate-900 text-left text-xs uppercase tracking-wide text-slate-400">
            <tr>
              <th className="px-4 py-3">Código</th>
              <th className="px-4 py-3">URL Original</th>
              <th className="px-4 py-3 text-center">Cliques</th>
              <th className="px-4 py-3">Data</th>
              <th className="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 bg-slate-950">
            {links.map((link) => (
              <tr
                key={link.code}
                className={link.isActive ? '' : 'opacity-50'}
              >
                <td className="px-4 py-3 font-mono text-blue-400">
                  {link.code}
                </td>
                <td className="max-w-[200px] truncate px-4 py-3 text-slate-300">
                  {link.originalUrl}
                </td>
                <td className="px-4 py-3 text-center text-slate-300">
                  {link.clicks}
                </td>
                <td className="px-4 py-3 text-slate-400">
                  {formatDate(link.createdAt)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Link
                      to={`/stats/${link.code}`}
                      className="rounded-md bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-700"
                    >
                      Ver Estatísticas
                    </Link>
                    {link.isActive && (
                      <button
                        type="button"
                        onClick={() => handleDeactivate(link.code)}
                        className="rounded-md bg-red-950 px-2.5 py-1.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-900"
                      >
                        Desativar
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}