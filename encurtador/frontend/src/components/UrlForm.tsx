import { useState } from 'react'
import toast from 'react-hot-toast'
import { QRCodeSVG } from 'qrcode.react'
import { api } from '../lib/api'
import { isValidUrl } from '../lib/validation'
import { useLinkStore } from '../store/useLinkStore'
import type { LinkItem } from '../types'

interface ShortenResponse {
  code: string
  short_url: string
  original_url: string
  clicks: number
  created_at: string
}

const CUSTOM_CODE_REGEX = /^[a-zA-Z0-9]{1,16}$/

export default function UrlForm() {
  const [url, setUrl] = useState('')
  const [touched, setTouched] = useState(false)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<LinkItem | null>(null)
  const [showQr, setShowQr] = useState(false)
  const [useCustom, setUseCustom] = useState(false)
  const [customCode, setCustomCode] = useState('')
  const [useExpiry, setUseExpiry] = useState(false)
  const [expiryDate, setExpiryDate] = useState('')
  const addLink = useLinkStore((s) => s.addLink)

  const valid = isValidUrl(url)
  const customValid = !useCustom || CUSTOM_CODE_REGEX.test(customCode)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!valid || !customValid) {
      setTouched(true)
      return
    }

    setLoading(true)
    try {
      const { data } = await api.post<ShortenResponse>('/shorten', {
        url,
        ...(useCustom && customCode ? { custom_code: customCode } : {}),
        ...(useExpiry && expiryDate ? { expires_at: expiryDate } : {}),
      })
      const link: LinkItem = {
        code: data.code,
        shortUrl: data.short_url,
        originalUrl: data.original_url,
        clicks: data.clicks,
        createdAt: data.created_at,
        isActive: true,
        custom: useCustom,
        expiresAt: useExpiry ? expiryDate : null,
      }
      setResult(link)
      setShowQr(false)
      addLink(link)
      toast.success('Link encurtado com sucesso!')
    } catch (err: any) {
      toast.error(err.response?.data?.error ?? 'Erro ao encurtar link')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-xl">
      <form onSubmit={handleSubmit} className="flex flex-col gap-2" noValidate>
        <input
          type="text"
          value={url}
          onChange={(e) => {
            setUrl(e.target.value)
            setTouched(true)
          }}
          placeholder="https://exemplo.com/artigo-muito-longo"
          className={`w-full rounded-lg border bg-slate-900 px-4 py-3 text-white placeholder-slate-500 outline-none transition-colors focus:border-blue-500 ${
            touched && !valid
              ? 'border-red-500'
              : touched && valid
                ? 'border-green-500'
                : 'border-slate-700'
          }`}
        />
        {touched && !valid && (
          <p className="text-sm text-red-400">
            URL inválida — deve começar com http:// ou https://
          </p>
        )}

        <div className="grid gap-2 rounded-lg border border-slate-700 bg-slate-900 p-3 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={useCustom}
              onChange={(e) => setUseCustom(e.target.checked)}
              className="accent-blue-500"
            />
            Código personalizado
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={useExpiry}
              onChange={(e) => setUseExpiry(e.target.checked)}
              className="accent-blue-500"
            />
            Data de expiração
          </label>

          {useCustom && (
            <input
              type="text"
              value={customCode}
              onChange={(e) => setCustomCode(e.target.value)}
              placeholder="meu-link (letras e números, máx. 16)"
              className={`rounded-lg border bg-slate-950 px-3 py-2 text-white placeholder-slate-600 outline-none focus:border-blue-500 ${
                customValid ? 'border-slate-700' : 'border-red-500'
              }`}
            />
          )}
          {useCustom && !customValid && (
            <p className="text-xs text-red-400">
              Apenas letras e números, no máximo 16 caracteres
            </p>
          )}

          {useExpiry && (
            <input
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-blue-500 [color-scheme:dark]"
            />
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? 'Encurtando...' : 'Encurtar'}
        </button>
      </form>

      {result && (
        <div className="mt-4 rounded-lg border border-slate-700 bg-slate-900 p-4">
          <div className="flex items-center justify-between gap-3">
            <a
              href={result.shortUrl}
              target="_blank"
              rel="noreferrer"
              className="truncate font-mono text-sm text-blue-400 hover:underline"
            >
              {result.shortUrl}
            </a>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => setShowQr((v) => !v)}
                className="rounded-md bg-slate-700 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-slate-600"
              >
                QR Code
              </button>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(result.shortUrl)
                  toast.success('Link copiado!')
                }}
                className="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-blue-500"
              >
                Copiar
              </button>
            </div>
          </div>
          {showQr && (
            <div className="mt-4 flex justify-center rounded-md bg-white p-4">
              <QRCodeSVG value={result.shortUrl} size={160} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}