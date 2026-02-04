import { fetchAllMetalPrices, fetchUsdInrRate } from '$lib/api';
import { STORAGE_KEYS, CACHE_TTL_MS, REFRESH_INTERVAL_MS, METAL_NAMES } from '$lib/constants';
import { getFromStorage, setToStorage, isExpired } from '$lib/utils/storage';
import { ozToKg } from '$lib/utils/conversions';
import type { MetalPrice, FxRate, PriceDisplay, FetchStatus, ApiError } from '$lib/types';

interface PriceState {
	metals: MetalPrice[];
	fxRate: FxRate | null;
	status: FetchStatus;
	error: ApiError | null;
	lastFetchedAt: number | null;
	nextRefreshAt: number | null;
}

interface BaselinePrices {
	prices: Record<string, number>;
	timestamp: number;
}

function createPriceStore() {
	let state = $state<PriceState>({
		metals: [],
		fxRate: null,
		status: 'idle',
		error: null,
		lastFetchedAt: null,
		nextRefreshAt: null
	});

	let previousPrices = $state<Map<string, number>>(new Map());
	let baselinePrices = $state<Map<string, number>>(new Map());
	let refreshTimer: ReturnType<typeof setTimeout> | null = null;

	const prices = $derived.by<PriceDisplay[]>(() => {
		if (!state.fxRate || state.metals.length === 0) return [];

		return state.metals.map((metal) => {
			const usdPerKg = ozToKg(metal.priceUsdOz);
			const inrPerKg = usdPerKg * state.fxRate!.rate;
			const inrPer10g = inrPerKg / 100;

			const baseline = baselinePrices.get(metal.metal);
			let change = 0;
			let changePercent = 0;

			if (baseline && baseline > 0) {
				change = metal.priceUsdOz - baseline;
				changePercent = (change / baseline) * 100;
			}

			return {
				metal: metal.metal,
				name: METAL_NAMES[metal.metal] ?? metal.metal,
				usdPerOz: metal.priceUsdOz,
				inrPer10g,
				inrPerKg,
				change,
				changePercent,
				timestamp: metal.timestamp
			};
		});
	});

	const isStale = $derived(
		!state.lastFetchedAt || Date.now() - state.lastFetchedAt > CACHE_TTL_MS
	);

	function loadBaseline() {
		const cached = getFromStorage<BaselinePrices>(STORAGE_KEYS.DAILY_BASELINE);

		if (cached?.data) {
			const isOld = Date.now() - cached.data.timestamp > 24 * 60 * 60 * 1000;

			if (!isOld) {
				Object.entries(cached.data.prices).forEach(([metal, price]) => {
					baselinePrices.set(metal, price);
				});
			}
		}
	}

	function updateBaseline(metals: MetalPrice[]) {
		const shouldUpdate = baselinePrices.size === 0;

		if (shouldUpdate) {
			const pricesMap: Record<string, number> = {};
			metals.forEach((m) => {
				pricesMap[m.metal] = m.priceUsdOz;
				baselinePrices.set(m.metal, m.priceUsdOz);
			});

			const baseline: BaselinePrices = {
				prices: pricesMap,
				timestamp: Date.now()
			};

			setToStorage(STORAGE_KEYS.DAILY_BASELINE, baseline, 24 * 60 * 60 * 1000);
		}
	}

	function loadFromCache() {
		const cachedMetals = getFromStorage<MetalPrice[]>(STORAGE_KEYS.METAL_PRICES);
		const cachedFx = getFromStorage<FxRate>(STORAGE_KEYS.FX_RATES);

		if (cachedMetals?.data) {
			state.metals = cachedMetals.data;
			state.lastFetchedAt = cachedMetals.fetchedAt;
			cachedMetals.data.forEach((m) => previousPrices.set(m.metal, m.priceUsdOz));
		}

		if (cachedFx?.data) {
			state.fxRate = cachedFx.data;
		}

		if (cachedMetals?.data || cachedFx?.data) {
			state.status = isExpired(cachedMetals) || isExpired(cachedFx) ? 'stale' : 'success';
		}
	}

	async function fetchPrices(isManual = false) {
		if (state.status === 'loading') return;

		const hadData = state.metals.length > 0;
		state.status = hadData ? state.status : 'loading';
		state.error = null;

		try {
			const [metals, fxRate] = await Promise.all([fetchAllMetalPrices(), fetchUsdInrRate()]);

			state.metals.forEach((m) => previousPrices.set(m.metal, m.priceUsdOz));

			state.metals = metals;
			state.fxRate = fxRate;
			state.status = 'success';
			state.lastFetchedAt = Date.now();
			state.nextRefreshAt = Date.now() + REFRESH_INTERVAL_MS;

			setToStorage(STORAGE_KEYS.METAL_PRICES, metals, CACHE_TTL_MS);
			setToStorage(STORAGE_KEYS.FX_RATES, fxRate, CACHE_TTL_MS);

			updateBaseline(metals);

			scheduleRefresh();
		} catch (err) {
			const apiError = err as ApiError;
			state.error = {
				type: apiError?.type ?? 'unknown',
				message: apiError?.message ?? 'Failed to fetch prices',
				retryAfter: apiError?.retryAfter
			};
			state.status = hadData ? 'stale' : 'error';

			if (apiError?.type === 'rate-limit') {
				state.status = 'rate-limited';
				const retryMs = (apiError.retryAfter ?? 60) * 1000;
				state.nextRefreshAt = Date.now() + retryMs;
				scheduleRefresh(retryMs);
			}
		}
	}

	function scheduleRefresh(ms = REFRESH_INTERVAL_MS) {
		if (refreshTimer) clearTimeout(refreshTimer);
		refreshTimer = setTimeout(() => fetchPrices(), ms);
	}

	function getPreviousPrice(metal: string): number | undefined {
		return previousPrices.get(metal);
	}

	function init() {
		loadBaseline();
		loadFromCache();
		fetchPrices();
	}

	function cleanup() {
		if (refreshTimer) clearTimeout(refreshTimer);
	}

	return {
		get state() {
			return state;
		},
		get prices() {
			return prices;
		},
		get isStale() {
			return isStale;
		},
		fetchPrices,
		getPreviousPrice,
		init,
		cleanup
	};
}

export const priceStore = createPriceStore();
