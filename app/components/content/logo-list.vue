<script setup lang="ts">
type Logo = {
	image?: string;
	href?: string;
	name?: string;
};
const props = defineProps<{
	logos: Array<Logo>;
}>();
</script>

<template>
	<div class="w-full justify-center flex text-center text-neutral-500 pb-2">
		<slot />
	</div>
	<div class="relative flex flex-row flex-wrap justify-center lg:flex-nowrap gap-6 mt-6 mb-4">
		<div
			v-for="logo in props.logos"
			:key="logo.image"
			class="lg:h-10 flex items-center justify-center rounded bg-white"
		>
			<NuxtLink
				v-if="logo.href"
				:href="logo.href"
				target="_blank"
				rel="noopener noreferrer"
				class="flex h-10 lg:h-20 items-center justify-center"
			>
				<NuxtImg
					:src="logo.image"
					:alt="logo.name ?? ''"
					height="80"
					densities="x1 x2"
					:format="logo.image?.endsWith('.svg') ? undefined : 'webp'"
					loading="lazy"
					class="block max-w-full h-full max-h-20 w-auto object-contain hover:opacity-80 transition duration-200"
				/>
			</NuxtLink>

			<NuxtImg
				v-else
				:src="logo.image"
				:alt="logo.name ?? ''"
				height="80"
				densities="x1 x2"
				:format="logo.image?.endsWith('.svg') ? undefined : 'webp'"
				loading="lazy"
				class="block max-w-full h-10 lg:h-20 w-auto object-contain"
			/>
		</div>
	</div>
</template>
