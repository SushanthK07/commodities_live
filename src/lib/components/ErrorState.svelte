<script lang="ts">
	import type { ApiError } from '$lib/types';

	interface Props {
		error: ApiError;
		onRetry: () => void;
	}

	let { error, onRetry }: Props = $props();

	const title = $derived(() => {
		switch (error.type) {
			case 'rate-limit':
				return 'Rate Limit Reached';
			case 'network':
				return 'Connection Issue';
			default:
				return 'Unable to Load Prices';
		}
	});

	const description = $derived(() => {
		switch (error.type) {
			case 'rate-limit':
				return error.retryAfter
					? `The price API is temporarily unavailable. Live prices will resume in ~${error.retryAfter} seconds.`
					: 'The price API is temporarily unavailable. Please try again later.';
			case 'network':
				return 'Unable to connect to the price server. Check your internet connection.';
			default:
				return error.message || 'Something went wrong. Please try again.';
		}
	});
</script>

<div class="animate-fade-in rounded-2xl border border-border bg-bg-card p-8 text-center sm:p-12">
	<div class="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-down/10">
		<span class="text-2xl text-down">!</span>
	</div>

	<h2 class="mb-2 text-lg font-semibold text-text sm:text-xl">{title()}</h2>
	<p class="mx-auto mb-6 max-w-md text-sm text-text-secondary sm:text-base">{description()}</p>

	<button
		type="button"
		onclick={onRetry}
		class="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
	>
		<span>↻</span>
		Try Again
	</button>
</div>
