export function formatDateTime(timestamp: number): string {
	return new Intl.DateTimeFormat('en-US', {
		weekday: 'short',
		year: 'numeric',
		month: 'short',
		day: 'numeric',
		hour: 'numeric',
		minute: '2-digit',
		hour12: true
	}).format(timestamp);
}

export function formatDateShort(timestamp: number): string {
	return new Intl.DateTimeFormat('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric'
	}).format(timestamp);
}

export function formatTimeShort(timestamp: number): string {
	return new Intl.DateTimeFormat('en-US', {
		hour: 'numeric',
		minute: '2-digit',
		hour12: true
	}).format(timestamp);
}

export function isMoreThan24HoursAgo(timestamp: number): boolean {
	return Date.now() - timestamp > 24 * 60 * 60 * 1000;
}
