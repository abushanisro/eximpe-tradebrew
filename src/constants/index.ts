// Application constants
export const APP_CONFIG = {
  REFRESH_INTERVAL: 120, // seconds
  UPDATE_INTERVAL: 1000, // milliseconds
  APP_NAME: "TradeBrew",
  APP_TAGLINE: "Your Daily Cross-Border Trade Intelligence",
} as const;

// Navigation links
export const NAVIGATION_LINKS = [
  { href: "#markets", label: "Markets" },
  { href: "#rates", label: "Rates" },
  { href: "#commodities", label: "Commodities" },
  { href: "#news", label: "News" },
] as const;

// Currency pairs data
export interface CurrencyPair {
  pair: string;
  rate: string;
  change: number;
  trend: "up" | "down";
}

export const CURRENCY_PAIRS: CurrencyPair[] = [
  { pair: "USD/INR", rate: "87.62", change: -0.43, trend: "down" },
  { pair: "EUR/INR", rate: "95.24", change: 0.18, trend: "up" },
  { pair: "GBP/INR", rate: "112.45", change: 0.22, trend: "up" },
  { pair: "JPY/INR (per 100)", rate: "58.73", change: -0.15, trend: "down" },
] as const;

// Date formatting options
export const DATE_FORMAT_OPTIONS: Intl.DateTimeFormatOptions = {
  day: "numeric",
  month: "long",
  year: "numeric",
} as const;

export const TIME_FORMAT_OPTIONS: Intl.DateTimeFormatOptions = {
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
} as const;