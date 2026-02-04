<script lang="ts">
	import type { FetchStatus } from '$lib/types';
	import { formatRelativeTime, formatTimestamp } from '$lib/utils/conversions';

	interface Props {
		status: FetchStatus;
		lastFetchedAt: number | null;
		nextRefreshAt: number | null;
		fxRate: number | null;
	}

	let { status, lastFetchedAt, nextRefreshAt, fxRate }: Props = $props();

	let now = $state(Date.now());

	$effect(() => {
		const interval = setInterval(() => {
			now = Date.now();
		}, 30000);
		return () => clearInterval(interval);
	});

	const nextRefreshIn = $derived(() => {
		if (!nextRefreshAt) return null;
		const diff = nextRefreshAt - now;
		if (diff <= 0) return 'soon';
		const minutes = Math.ceil(diff / 60000);
		return `${minutes}m`;
	});
</script>

<div class="flex flex-col gap-2 text-xs text-text-muted sm:flex-row sm:items-center sm:justify-between sm:text-sm">
	<div class="flex items-center gap-3 sm:gap-4">
		{#if status === 'loading'}
			<span class="flex items-center gap-2">
				<span class="h-2 w-2 animate-pulse rounded-full bg-accent"></span>
				<span class="hidden sm:inline">Fetching latest prices...</span>
				<span class="sm:hidden">Fetching...</span>
			</span>
		{:else if status === 'success'}
			<span class="flex items-center gap-2">
				<span class="h-2 w-2 rounded-full bg-up"></span>
				Live
			</span>
		{:else if status === 'stale'}
			<span class="flex items-center gap-2">
				<span class="h-2 w-2 rounded-full bg-gold-muted"></span>
				Cached
			</span>
		{:else if status === 'rate-limited'}
			<span class="flex items-center gap-2">
				<span class="h-2 w-2 rounded-full bg-down-muted"></span>
				Rate limited
			</span>
		{:else if status === 'error'}
			<span class="flex items-center gap-2">
				<span class="h-2 w-2 rounded-full bg-down"></span>
				Offline
			</span>
		{/if}

		{#if fxRate}
			<span class="font-medium text-text-secondary">
				1 USD = ₹{fxRate.toFixed(2)}
			</span>
		{/if}
	</div>

	<div class="flex items-center gap-3 sm:gap-4">
		{#if lastFetchedAt}
			<span class="hidden sm:inline">
				Updated {formatRelativeTime(lastFetchedAt)}
			</span>
		{/if}

		{#if nextRefreshIn() && status !== 'loading'}
			<span>
				Refresh in {nextRefreshIn()}
			</span>
		{/if}
	</div>
</div>
