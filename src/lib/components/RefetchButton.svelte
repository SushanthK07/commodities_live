<script lang="ts">
	interface Props {
		loading?: boolean;
		disabled?: boolean;
		onclick: () => void;
	}

	let { loading = false, disabled = false, onclick }: Props = $props();
</script>

<button
	type="button"
	{onclick}
	disabled={disabled || loading}
	class="group relative flex items-center gap-2 overflow-hidden rounded-xl border border-border bg-bg-elevated px-4 py-2.5 text-sm font-medium text-text-secondary transition-all duration-200 hover:border-accent/50 hover:bg-bg-hover hover:text-text disabled:cursor-not-allowed disabled:opacity-50 sm:px-5 sm:py-3"
>
	<span
		class="transition-transform duration-500"
		class:animate-spin={loading}
		style="animation-duration: 1s;"
	>
		↻
	</span>
	<span>{loading ? 'Refreshing...' : 'Refresh'}</span>

	<div
		class="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/5 to-transparent transition-transform duration-500 group-hover:translate-x-full"
	></div>
</button>
