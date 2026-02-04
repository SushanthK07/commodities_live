<script lang="ts">
	import { formatDateShort, formatTimeShort } from '$lib/utils/date';

	let now = $state(Date.now());

	$effect(() => {
		const interval = setInterval(() => {
			now = Date.now();
		}, 1000);

		return () => clearInterval(interval);
	});

	const date = $derived(formatDateShort(now));
	const time = $derived(formatTimeShort(now));
</script>

<div class="flex flex-col items-end gap-0.5 text-right">
	<time class="text-xs font-medium text-text-secondary sm:text-sm">
		{date}
	</time>
	<time class="text-lg font-semibold tabular-nums text-text sm:text-xl">
		{time}
	</time>
</div>
