<script lang="ts">
	interface Props {
		message: string;
		show: boolean;
	}

	let { message, show }: Props = $props();
</script>

{#if show}
	<div
		class="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 animate-fade-in rounded-lg bg-bg-elevated px-4 py-3 shadow-lg sm:bottom-6"
	>
		<div class="flex items-center gap-2 text-sm text-text">
			<svg
				xmlns="http://www.w3.org/2000/svg"
				fill="none"
				viewBox="0 0 24 24"
				stroke-width="2"
				stroke="currentColor"
				class="h-5 w-5 text-up"
			>
				<path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
			</svg>
			{message}
		</div>
	</div>
{/if}
