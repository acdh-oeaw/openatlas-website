<script setup lang="ts">
import { createUrl } from "@acdh-oeaw/lib";
import type { SoftwareApplication, WithContext } from "schema-dts";

const t = useTranslations();

usePageMetadata({
	title: t("OpenAtlasPage.meta.title"),
	description: t("OpenAtlasPage.meta.description"),
});

const env = useRuntimeConfig();

useJsonLd(() => {
	const baseUrl = env.public.app.baseUrl;
	const software: WithContext<SoftwareApplication> = {
		"@context": "https://schema.org",
		"@type": "SoftwareApplication",
		name: "OpenAtlas",
		description: t("OpenAtlasPage.meta.description"),
		url: String(createUrl({ baseUrl, pathname: "/openatlas" })),
		applicationCategory: "Research data management",
		operatingSystem: "Linux",
		softwareRequirements: "Python, PostgreSQL, PostGIS",
		license: "https://github.com/craws/OpenAtlas/blob/main/COPYING",
		isAccessibleForFree: true,
		offers: { "@type": "Offer", price: 0, priceCurrency: "EUR" },
		softwareHelp: { "@type": "CreativeWork", url: "https://manual.openatlas.eu/" },
		sameAs: ["https://github.com/craws/OpenAtlas"],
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
