import { API_ENDPOINTS } from '$lib/constants';
import type { FxRate, ApiError } from '$lib/types';

interface FxApiResponse {
	date: string;
	usd: Record<string, number>;
}

async function fetchFromEndpoint(url: string): Promise<FxApiResponse> {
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
			message: `Failed to fetch FX rates: ${response.status}`
		};
		throw error;
	}

	return response.json();
}

export async function fetchUsdInrRate(): Promise<FxRate> {
	let data: FxApiResponse;

	try {
		data = await fetchFromEndpoint(API_ENDPOINTS.FX_PRIMARY);
	} catch (primaryError) {
		try {
			data = await fetchFromEndpoint(API_ENDPOINTS.FX_FALLBACK);
		} catch {
			throw primaryError;
		}
	}

	const inrRate = data.usd?.inr;

	if (typeof inrRate !== 'number') {
		const error: ApiError = {
			type: 'parse',
			message: 'INR rate not found in response'
		};
		throw error;
	}

	return {
		from: 'USD',
		to: 'INR',
		rate: inrRate,
		timestamp: Date.now()
	};
}
