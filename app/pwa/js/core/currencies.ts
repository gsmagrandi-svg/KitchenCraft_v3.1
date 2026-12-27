import type { CurrencyCode, LangCode } from '../types/shell';
import { KC_KEYS, kcStore } from './storage';

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  labels: Record<LangCode, string>;
}

/**
 * Locked global list of 13 non-converted currencies (EUR default).
 * No automatic exchange rate conversion is ever performed.
 */
export const LOCKED_CURRENCIES: readonly CurrencyMeta[] = [
  { code: 'EUR', symbol: '€', labels: { fr: 'Euro', ar: 'يورو', en: 'Euro' } },
  { code: 'USD', symbol: '$', labels: { fr: 'Dollar US', ar: 'دولار أمريكي', en: 'US Dollar' } },
  { code: 'DZD', symbol: 'DA', labels: { fr: 'Dinar algérien', ar: 'دينار جزائري', en: 'Algerian Dinar' } },
  { code: 'TND', symbol: 'DT', labels: { fr: 'Dinar tunisien', ar: 'دينار تونسي', en: 'Tunisian Dinar' } },
  { code: 'MAD', symbol: 'DH', labels: { fr: 'Dirham marocain', ar: 'درهم مغربي', en: 'Moroccan Dirham' } },
  { code: 'GBP', symbol: '£', labels: { fr: 'Livre sterling', ar: 'جنيه إسترليني', en: 'British Pound' } },
  { code: 'CHF', symbol: 'CHF', labels: { fr: 'Franc suisse', ar: 'فرنك سويسري', en: 'Swiss Franc' } },
  { code: 'CAD', symbol: 'CA$', labels: { fr: 'Dollar canadien', ar: 'دولار كندي', en: 'Canadian Dollar' } },
  { code: 'SAR', symbol: 'SAR', labels: { fr: 'Riyal saoudien', ar: 'ريال سعودي', en: 'Saudi Riyal' } },
  { code: 'AED', symbol: 'AED', labels: { fr: 'Dirham émirati', ar: 'درهم إماراتي', en: 'UAE Dirham' } },
  { code: 'EGP', symbol: 'E£', labels: { fr: 'Livre égyptienne', ar: 'جنيه مصري', en: 'Egyptian Pound' } },
  { code: 'QAR', symbol: 'QAR', labels: { fr: 'Riyal qatari', ar: 'ريال قطري', en: 'Qatari Riyal' } },
  { code: 'KWD', symbol: 'KWD', labels: { fr: 'Dinar koweïtien', ar: 'دينار كويتي', en: 'Kuwaiti Dinar' } },
] as const;

export const DEFAULT_CURRENCY: CurrencyCode = 'EUR';

const CURRENCY_SET = new Set<string>(LOCKED_CURRENCIES.map((c) => c.code));

export function isValidCurrency(code: string | null | undefined): code is CurrencyCode {
  return typeof code === 'string' && CURRENCY_SET.has(code);
}

export function getSavedCurrency(): CurrencyCode {
  const stored = kcStore.get(KC_KEYS.CURRENCY);
  return isValidCurrency(stored) ? stored : DEFAULT_CURRENCY;
}

export function saveCurrency(code: CurrencyCode): void {
  if (isValidCurrency(code)) {
    kcStore.set(KC_KEYS.CURRENCY, code);
  }
}
