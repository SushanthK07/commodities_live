<script lang="ts">
	import type { PriceDisplay } from '$lib/types';
	import { formatPercent, formatRelativeTime } from '$lib/utils/conversions';
	import PriceValue from './PriceValue.svelte';

	interface Props {
		price: PriceDisplay;
		previousUsdOz?: number;
	}

	let { price, previousUsdOz }: Props = $props();

	const isGold = $derived(price.metal === 'XAU');
	const isUp = $derived(price.changePercent >= 0);
	const priceChanged = $derived(previousUsdOz !== undefined && previousUsdOz !== price.usdPerOz);
</script>

<article
	class="group relative overflow-hidden rounded-2xl border border-border bg-bg-card p-6 transition-all duration-300 hover:border-border/80 hover:bg-bg-hover sm:p-8 {isGold ? 'shadow-glow-gold' : 'shadow-glow-silver'}"
>
	<div class="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
		style="background: radial-gradient(600px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), {isGold ? 'rgba(251, 191, 36, 0.04)' : 'rgba(228, 228, 231, 0.03)'}, transparent 40%);"
	></div>

	<header class="relative mb-6 flex items-start justify-between">
		<div class="flex items-center gap-3">
			<div
				class="flex h-10 w-10 items-center justify-center rounded-xl sm:h-12 sm:w-12 {isGold ? 'bg-gold/10' : 'bg-silver/10'}"
			>
				<span class="text-lg sm:text-xl {isGold ? 'text-gold' : 'text-silver'}">
					{isGold ? '✦' : '◇'}
				</span>
			</div>
			<div>
				<h2 class="text-lg font-semibold text-text sm:text-xl">{price.name}</h2>
				<p class="text-xs text-text-muted sm:text-sm">{price.metal}</p>
			</div>
		</div>

		<div
			class="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium sm:text-sm {isUp ? 'bg-up/10 text-up' : 'bg-down/10 text-down'}"
		>
			<span>{isUp ? '↑' : '↓'}</span>
			<span>{formatPercent(price.changePercent)}</span>
		</div>
	</header>

	<div class="relative space-y-4">
		<div>
			<p class="mb-1 text-xs text-text-muted sm:text-sm">USD / troy oz</p>
			<PriceValue value={price.usdPerOz} currency="USD" size="large" animate={priceChanged} />
		</div>

		<div class="border-t border-border-subtle pt-4">
			{#if isGold}
				<p class="mb-1 text-xs text-text-muted">INR / 10 grams</p>
				<PriceValue value={price.inrPer10g} currency="INR" size="medium" />
			{:else}
				<p class="mb-1 text-xs text-text-muted">INR / kilogram</p>
				<PriceValue value={price.inrPerKg} currency="INR" size="medium" />
			{/if}
		</div>
	</div>

	<footer class="relative mt-6 flex items-center justify-between border-t border-border-subtle pt-4">
		<span class="text-xs text-text-muted">
			Updated {formatRelativeTime(price.timestamp)}
		</span>
	</footer>
</article>
