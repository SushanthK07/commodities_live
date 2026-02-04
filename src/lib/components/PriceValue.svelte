<script lang="ts">
	import { formatCompactPrice } from '$lib/utils/conversions';

	interface Props {
		value: number;
		currency: 'USD' | 'INR';
		size?: 'large' | 'medium' | 'small';
		animate?: boolean;
	}

	let { value, currency, size = 'small', animate = false }: Props = $props();

	let displayValue = $state(value);
	let isAnimating = $state(false);
	let lastAnimatedValue = $state<number | null>(null);
	let animationFrame: number | null = null;

	$effect(() => {
		const targetValue = value;
		const valueChanged = lastAnimatedValue !== null && Math.abs(targetValue - lastAnimatedValue) > 0.01;

		if (animate && valueChanged && !isAnimating) {
			isAnimating = true;
			const start = displayValue;
			const end = targetValue;
			const duration = 600;
			const startTime = performance.now();

			function tick(currentTime: number) {
				const elapsed = currentTime - startTime;
				const progress = Math.min(elapsed / duration, 1);
				const eased = 1 - Math.pow(1 - progress, 3);

				displayValue = start + (end - start) * eased;

				if (progress < 1) {
					animationFrame = requestAnimationFrame(tick);
				} else {
					displayValue = end;
					isAnimating = false;
					lastAnimatedValue = end;
					animationFrame = null;
				}
			}

			if (animationFrame) cancelAnimationFrame(animationFrame);
			animationFrame = requestAnimationFrame(tick);
		} else if (!animate || lastAnimatedValue === null) {
			displayValue = targetValue;
			lastAnimatedValue = targetValue;
		}

		return () => {
			if (animationFrame) cancelAnimationFrame(animationFrame);
		};
	});

	const formatted = $derived(formatCompactPrice(displayValue, currency));
</script>

<span
	class="tabular-nums transition-colors duration-300 {size === 'large'
		? 'text-2xl font-semibold text-text sm:text-3xl'
		: size === 'medium'
			? 'text-xl font-medium text-text sm:text-2xl'
			: 'text-base font-medium text-text-secondary sm:text-lg'} {isAnimating ? 'text-accent' : ''}"
>
	{formatted}
</span>
