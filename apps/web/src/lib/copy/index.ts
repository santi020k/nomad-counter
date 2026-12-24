import type { Locale } from '../locale'
import { type Copy, en } from './en.ts'
import { es } from './es.ts'

const copy: Record<Locale, Copy> = { en, es }

export const getCopy = (locale: Locale): Copy => copy[locale]
