import { randomBytes } from 'crypto'

import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

export function generateApiToken(): string {
  return randomBytes(16).toString('hex')
}

export function normalizePhone(phone: string): string {
  if (!phone || typeof phone !== 'string') {
    throw new Error('Phone number must be a non-empty string')
  }

  let cleaned = phone.replace(/\D/g, '')

  if (cleaned.length === 0) {
    throw new Error('Phone number must contain at least one digit')
  }

  if (cleaned.startsWith('0')) {
    cleaned = cleaned.substring(1)
  }

  if (cleaned.startsWith('90')) {
    cleaned = cleaned.substring(2)
  }

  if (cleaned.length === 0) {
    throw new Error('Invalid phone number format')
  }

  return `+90${cleaned}`
}

