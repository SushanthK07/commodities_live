<script lang="ts">
	import { onMount } from 'svelte';
	import type { PriceDisplay } from '$lib/types';

	interface Props {
		prices: PriceDisplay[];
		disabled?: boolean;
		onShared?: () => void;
	}

	let { prices, disabled = false, onShared }: Props = $props();
	let canShare = $state(false);

	onMount(() => {
		canShare = typeof navigator !== 'undefined' && 'share' in navigator;
	});

	function formatPrice(value: number, decimals = 2): string {
		return value.toLocaleString('en-US', {
			minimumFractionDigits: decimals,
			maximumFractionDigits: decimals
		});
	}

	function generateShareText(): string {
		const gold = prices.find((p) => p.metal === 'XAU');
		const silver = prices.find((p) => p.metal === 'XAG');

		if (!gold || !silver) return '';

		const lines = [
			'Live Precious Metal Prices',
			'',
			'GOLD',
			`USD ${formatPrice(gold.usdPerOz)}/oz`,
			`INR ${formatPrice(gold.inrPer10g, 0)}/10gm`,
			'',
			'SILVER',
			`USD ${formatPrice(silver.usdPerOz)}/oz`,
			`INR ${formatPrice(silver.inrPerKg, 0)}/kg`,
			'',
			'Track live prices at',
			'https://commoditieslive.vercel.app/'
		];

		return lines.join('\n');
	}

	async function handleShare() {
		const text = generateShareText();
		try {
			await navigator.share({
				text,
				title: 'Live Gold & Silver Prices'
			});
			onShared?.();
		} catch (err) {
			if ((err as Error).name !== 'AbortError') {
				console.error('Share failed:', err);
			}
		}
	}

	const isEnabled = $derived(canShare && prices.length >= 2 && !disabled);
</script>

{#if canShare}
	<button
		onclick={handleShare}
		disabled={!isEnabled}
		class="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-accent shadow-lg transition-all hover:scale-105 hover:shadow-xl disabled:opacity-50 disabled:hover:scale-100"
		aria-label="Share prices"
	>
		<svg
			xmlns="http://www.w3.org/2000/svg"
			fill="none"
			viewBox="0 0 24 24"
			stroke-width="2"
			stroke="currentColor"
			class="h-6 w-6 text-white"
		>
			<path
				stroke-linecap="round"
				stroke-linejoin="round"
				d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z"
			/>
		</svg>
	</button>
{/if}
