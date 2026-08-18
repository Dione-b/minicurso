export interface LinkItem {
  code: string
  shortUrl: string
  originalUrl: string
  clicks: number
  createdAt: string
  isActive: boolean
  custom?: boolean
  expiresAt?: string | null
}