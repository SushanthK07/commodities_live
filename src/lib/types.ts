export type Metal = 'XAU' | 'XAG';

export type Currency = 'USD' | 'INR';

export type Unit = 'oz' | 'kg';

export interface MetalPrice {
	metal: Metal;
	priceUsdOz: number;
	change: number;
	changePercent: number;
	timestamp: number;
}

export interface FxRate {
	from: Currency;
	to: Currency;
	rate: number;
	timestamp: number;
}

export interface PriceDisplay {
	metal: Metal;
	name: string;
	usdPerOz: number;
	inrPer10g: number;
	inrPerKg: number;
	change: number;
	changePercent: number;
	timestamp: number;
}

export interface CachedData<T> {
	data: T;
	fetchedAt: number;
	expiresAt: number;
}

export type FetchStatus = 'idle' | 'loading' | 'success' | 'error' | 'rate-limited' | 'stale';

export interface ApiError {
	type: 'network' | 'rate-limit' | 'parse' | 'unknown';
	message: string;
	retryAfter?: number;
}
