export const TROY_OZ_PER_KG = 32.1507;

export const REFRESH_INTERVAL_MS = 60 * 60 * 1000; // 1 hour

export const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

export const STORAGE_KEYS = {
	METAL_PRICES: 'commodities_metal_prices',
	FX_RATES: 'commodities_fx_rates',
	DAILY_BASELINE: 'commodities_daily_baseline',
	PREFERENCES: 'commodities_preferences'
} as const;

export const METAL_NAMES: Record<string, string> = {
	XAU: 'Gold',
	XAG: 'Silver'
};

export const API_ENDPOINTS = {
	GOLD_API_PRICE: 'https://api.gold-api.com/price',
	FX_PRIMARY: 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json',
	FX_FALLBACK: 'https://latest.currency-api.pages.dev/v1/currencies/usd.json'
} as const;
