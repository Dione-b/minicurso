const URL_REGEX = /^(https?:\/\/)[^\s]+$/

export function isValidUrl(url: string): boolean {
  return URL_REGEX.test(url)
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}