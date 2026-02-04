<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { priceStore } from '$lib/stores/prices.svelte';
	import {
		PriceCard,
		PriceCardSkeleton,
		RefetchButton,
		StatusBar,
		ErrorState,
		DateTimeDisplay,
		ShareButton,
		Toast
	} from '$lib/components';

	let showToast = $state(false);
	let toastMessage = $state('');
	let toastTimer: ReturnType<typeof setTimeout> | null = null;

	onMount(() => {
		priceStore.init();
	});

	onDestroy(() => {
		priceStore.cleanup();
		if (toastTimer) clearTimeout(toastTimer);
	});

	function handleRefresh() {
		priceStore.fetchPrices(true);
	}

	function showToastMessage(message: string) {
		if (toastTimer) clearTimeout(toastTimer);
		toastMessage = message;
		showToast = true;
		toastTimer = setTimeout(() => {
			showToast = false;
		}, 3000);
	}

	function handleShared() {
		showToastMessage('Prices shared successfully');
	}

	const isLoading = $derived(
		priceStore.state.status === 'loading' && priceStore.prices.length === 0
	);
	const showError = $derived(
		priceStore.state.status === 'error' && priceStore.prices.length === 0 && priceStore.state.error
	);
</script>

<svelte:head>
	<title>Live Gold & Silver Prices</title>
</svelte:head>

<main class="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12 lg:py-16">
	<header class="mb-8 sm:mb-12">
		<div class="mb-6 flex flex-col gap-4 sm:mb-8 sm:gap-6">
			<div class="flex items-start justify-between gap-4">
				<div>
					<h1 class="text-2xl font-semibold tracking-tight text-text sm:text-3xl lg:text-4xl">
						Precious Metals
					</h1>
					<p class="mt-1 text-sm text-text-secondary sm:mt-2 sm:text-base">
						Live international spot prices
					</p>
				</div>

				<DateTimeDisplay />
			</div>

			<div class="flex items-center justify-between gap-4">
				<div class="flex-1">
					<StatusBar
						status={priceStore.state.status}
						lastFetchedAt={priceStore.state.lastFetchedAt}
						nextRefreshAt={priceStore.state.nextRefreshAt}
						fxRate={priceStore.state.fxRate?.rate ?? null}
					/>
				</div>
				<RefetchButton loading={priceStore.state.status === 'loading'} onclick={handleRefresh} />
			</div>
		</div>

	</header>

	{#if isLoading}
		<div class="grid gap-4 sm:gap-6 lg:grid-cols-2">
			<PriceCardSkeleton />
			<PriceCardSkeleton />
		</div>
	{:else if showError}
		<ErrorState error={priceStore.state.error!} onRetry={handleRefresh} />
	{:else}
		<div class="grid gap-4 sm:gap-6 lg:grid-cols-2">
			{#each priceStore.prices as price (price.metal)}
				<PriceCard {price} previousUsdOz={priceStore.getPreviousPrice(price.metal)} />
			{/each}
		</div>

		{#if priceStore.state.status === 'stale' || priceStore.state.status === 'rate-limited'}
			<p class="mt-6 text-center text-sm text-text-muted">
				{#if priceStore.state.status === 'rate-limited'}
					Showing cached prices. Live data will resume automatically.
				{:else}
					Showing cached prices from your last visit.
				{/if}
			</p>
		{/if}
	{/if}
</main>

<footer class="border-t border-border-subtle py-6 text-center text-xs text-text-muted">
	<p>Prices sourced from public APIs. Data may be delayed.</p>
</footer>

<ShareButton
	prices={priceStore.prices}
	disabled={isLoading || showError}
	onShared={handleShared}
/>
<Toast show={showToast} message={toastMessage} />
