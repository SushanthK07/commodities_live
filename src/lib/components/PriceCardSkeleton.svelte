<script lang="ts">
	import Skeleton from './Skeleton.svelte';
</script>

<article class="rounded-2xl border border-border bg-bg-card p-6 sm:p-8">
	<header class="mb-6 flex items-start justify-between">
		<div class="flex items-center gap-3">
			<Skeleton class="h-10 w-10 sm:h-12 sm:w-12" />
			<div>
				<Skeleton class="mb-2 h-5 w-20 sm:h-6 sm:w-24" />
				<Skeleton class="h-3 w-12 sm:h-4" />
			</div>
		</div>
		<Skeleton class="h-6 w-16 rounded-full sm:h-7 sm:w-20" />
	</header>

	<div class="space-y-4">
		<div>
			<Skeleton class="mb-2 h-3 w-24 sm:h-4" />
			<Skeleton class="h-8 w-36 sm:h-10 sm:w-44" />
		</div>

		<div class="grid grid-cols-2 gap-4 border-t border-border-subtle pt-4">
			<div>
				<Skeleton class="mb-2 h-3 w-16" />
				<Skeleton class="h-5 w-24 sm:h-6 sm:w-28" />
			</div>
			<div>
				<Skeleton class="mb-2 h-3 w-16" />
				<Skeleton class="h-5 w-28 sm:h-6 sm:w-32" />
			</div>
		</div>
	</div>

	<footer class="mt-6 border-t border-border-subtle pt-4">
		<Skeleton class="h-3 w-28 sm:h-4 sm:w-32" />
	</footer>
</article>
