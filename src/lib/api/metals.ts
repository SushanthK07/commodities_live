import { API_ENDPOINTS } from '$lib/constants';
import type { MetalPrice, Metal, ApiError } from '$lib/types';

interface GoldApiResponse {
	price: number;
	name: string;
	symbol: string;
	updatedAt: string;
}

async function fetchMetalPrice(metal: Metal): Promise<MetalPrice> {
	const url = `${API_ENDPOINTS.GOLD_API_PRICE}/${metal}`;

	const response = await fetch(url, {
		headers: { Accept: 'application/json' }
	});

	if (response.status === 429) {
		const error: ApiError = {
			type: 'rate-limit',
			message: 'Rate limit exceeded',
			retryAfter: 60
		};
		throw error;
	}

	if (!response.ok) {
		const error: ApiError = {
			type: 'network',
			message: `Failed to fetch ${metal} price: ${response.status}`
		};
		throw error;
	}

	const data: GoldApiResponse = await response.json();

	return {
		metal,
		priceUsdOz: data.price,
		change: 0,
		changePercent: 0,
		timestamp: data.updatedAt ? new Date(data.updatedAt).getTime() : Date.now()
	};
}

export async function fetchAllMetalPrices(): Promise<MetalPrice[]> {
	const metals: Metal[] = ['XAU', 'XAG'];

	const results = await Promise.allSettled(metals.map((m) => fetchMetalPrice(m)));

	const prices: MetalPrice[] = [];
	const errors: ApiError[] = [];

	results.forEach((result, index) => {
		if (result.status === 'fulfilled') {
			prices.push(result.value);
		} else {
			const metal = metals[index];
			const err = result.reason as ApiError;
			errors.push({
				type: err?.type ?? 'unknown',
				message: err?.message ?? `Failed to fetch ${metal}`
			});
		}
	});

	if (prices.length === 0 && errors.length > 0) {
		throw errors[0];
	}

	return prices;
}
