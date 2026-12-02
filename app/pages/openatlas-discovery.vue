<script setup lang="ts">
import { createUrl } from "@acdh-oeaw/lib";
import type { SoftwareApplication, WithContext } from "schema-dts";

const t = useTranslations();

usePageMetadata({
	title: t("DiscoveryPage.title"),
	description: t("DiscoveryPage.meta.description"),
});

const env = useRuntimeConfig();

useJsonLd(() => {
	const baseUrl = env.public.app.baseUrl;
	const software: WithContext<SoftwareApplication> = {
		"@context": "https://schema.org",
		"@type": "SoftwareApplication",
		name: "OpenAtlas Discovery",
		description: t("DiscoveryPage.meta.description"),
		url: String(createUrl({ baseUrl, pathname: "/openatlas-discovery" })),
		applicationCategory: "Research data presentation",
		license: "https://github.com/acdh-oeaw/openatlas-discovery/blob/develop/license",
		isAccessibleForFree: true,
		offers: { "@type": "Offer", price: 0, priceCurrency: "EUR" },
		sameAs: ["https://github.com/acdh-oeaw/openatlas-discovery"],
		publisher: { "@id": createJsonLdId(baseUrl, "organization") },
	};
	return software;
});

const route = useRoute();

const contentPath = computed(() => {
	if (route.path === "/") {
		return "/";
	}

	return route.path;
});

const { data: content } = await useAsyncData(
	() => `content-${contentPath.value}`,
	() => queryCollection("pages").path(`${contentPath.value}`).first(),
);
</script>

<template>
	<MainContent class="grid content-start pb-8">
		<template v-if="content != null">
			<div class="container">
				<ContentRenderer v-if="content.body" :value="content.body" />
			</div>
		</template>
	</MainContent>
</template>
