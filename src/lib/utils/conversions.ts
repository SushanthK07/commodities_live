import { TROY_OZ_PER_KG } from '$lib/constants';

export function ozToKg(pricePerOz: number): number {
	return pricePerOz * TROY_OZ_PER_KG;
}

export function formatPrice(value: number, currency: 'USD' | 'INR'): string {
	const locale = currency === 'INR' ? 'en-IN' : 'en-US';
	return new Intl.NumberFormat(locale, {
		style: 'currency',
		currency,
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	}).format(value);
}

export function formatCompactPrice(value: number, currency: 'USD' | 'INR'): string {
	const locale = currency === 'INR' ? 'en-IN' : 'en-US';

	if (value >= 10000000) {
		return new Intl.NumberFormat(locale, {
			style: 'currency',
			currency,
			notation: 'compact',
			maximumFractionDigits: 2
		}).format(value);
	}

	return formatPrice(value, currency);
}

export function formatPercent(value: number): string {
	const sign = value >= 0 ? '+' : '';
	return `${sign}${value.toFixed(2)}%`;
}

export function formatTimestamp(timestamp: number): string {
	return new Intl.DateTimeFormat('en-US', {
		hour: 'numeric',
		minute: '2-digit',
		hour12: true
	}).format(timestamp);
}

export function formatRelativeTime(timestamp: number): string {
	const now = Date.now();
	const diff = now - timestamp;
	const minutes = Math.floor(diff / 60000);
	const hours = Math.floor(diff / 3600000);

	if (minutes < 1) return 'Just now';
	if (minutes < 60) return `${minutes}m ago`;
	if (hours < 24) return `${hours}h ago`;
	return formatTimestamp(timestamp);
}
