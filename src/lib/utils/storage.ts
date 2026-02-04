import type { CachedData } from '$lib/types';

export function getFromStorage<T>(key: string): CachedData<T> | null {
	if (typeof window === 'undefined') return null;

	try {
		const raw = localStorage.getItem(key);
		if (!raw) return null;

		const cached = JSON.parse(raw) as CachedData<T>;
		return cached;
	} catch {
		return null;
	}
}

export function setToStorage<T>(key: string, data: T, ttlMs: number): void {
	if (typeof window === 'undefined') return;

	try {
		const cached: CachedData<T> = {
			data,
			fetchedAt: Date.now(),
			expiresAt: Date.now() + ttlMs
		};
		localStorage.setItem(key, JSON.stringify(cached));
	} catch {
		// Storage full or unavailable
	}
}

export function isExpired<T>(cached: CachedData<T> | null): boolean {
	if (!cached) return true;
	return Date.now() > cached.expiresAt;
}

export function clearStorage(key: string): void {
	if (typeof window === 'undefined') return;
	localStorage.removeItem(key);
}
