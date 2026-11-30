<script lang="ts" setup>
import { createUrl, isNonEmptyString, removeTrailingSlash } from "@acdh-oeaw/lib";
import inter from "@fontsource-variable/inter/files/inter-latin-standard-normal.woff2?url";
import type { Organization, WebSite } from "schema-dts";
const env = useRuntimeConfig();
const locale = useLocale();
const t = useTranslations();
/**
 * `removeTrailingSlash("/")` returns "/", which would produce protocol-relative urls like
 * "//favicon.ico".
 */
const basePath = env.app.baseURL === "/" ? "" : removeTrailingSlash(env.app.baseURL);
function withBasePath(pathname: string) {
	if (basePath.length !== 0) {
		return `${basePath}${pathname}`;
	}
	return pathname;
}
const i18nHead = useLocaleHead();
useHead({
	htmlAttrs: { lang: computed(() => locale.value) },
	titleTemplate: computed(() => {
		return ["%s", t("DefaultLayout.meta.title")].join(" | ");
	}),
	title: computed(() => {
		return t("DefaultLayout.meta.title");
	}),
	link: computed(() => {
		return [
			{ href: withBasePath("/favicon.ico"), rel: "icon", sizes: "any" },
			{ href: withBasePath("/icon.svg"), rel: "icon", type: "image/svg+xml", sizes: "any" },
			{ href: withBasePath("/apple-icon.png"), rel: "apple-touch-icon" },
			{ href: withBasePath("/manifest.webmanifest"), rel: "manifest" },
			{ href: inter, rel: "preload", as: "font", type: "font/woff2", crossorigin: "anonymous" },
			...(i18nHead.value.link ?? []),
		];
	}),
	meta: computed(() => {
		const meta = [
			{ name: "description", content: t("DefaultLayout.meta.description") },
			{ name: "color-scheme", content: "light" },
			{ property: "og:type", content: "website" },
			{ property: "og:title", content: t("DefaultLayout.meta.title") },
			{ property: "og:site_name", content: t("DefaultLayout.meta.title") },
			{ property: "og:description", content: t("DefaultLayout.meta.description") },
			{
				property: "og:image",
				content: String(
					createUrl({
						baseUrl: env.public.app.baseUrl,
						pathname: withBasePath(`/${locale.value}/opengraph-image.png`),
					}),
				),
			},
			...(i18nHead.value.meta ?? []),
		];
		if (isNonEmptyString(env.public.app.googleSiteVerification)) {
			meta.push({
				name: "google-site-verification",
				content: env.public.app.googleSiteVerification,
			});
		}
		return meta;
	}),
});
useJsonLd(() => {
	const baseUrl = env.public.app.baseUrl;
	const organization: Organization = {
		"@type": "Organization",
		"@id": createJsonLdId(baseUrl, "organization"),
		name: t("DefaultLayout.meta.title"),
		url: String(createUrl({ baseUrl, pathname: withBasePath("/") })),
		logo: String(createUrl({ baseUrl, pathname: withBasePath("/android-chrome-512x512.png") })),
		email: "openatlas@oeaw.ac.at",
		sameAs: ["https://github.com/craws/OpenAtlas"],
		parentOrganization: {
			"@type": "ResearchOrganization",
			name: "Austrian Centre for Digital Humanities and Cultural Heritage",
			url: "https://www.oeaw.ac.at/acdh",
			parentOrganization: {
				"@type": "ResearchOrganization",
				name: "Austrian Academy of Sciences",
				url: "https://www.oeaw.ac.at/",
			},
		},
	};
	const website: WebSite = {
		"@type": "WebSite",
		"@id": createJsonLdId(baseUrl, "website"),
		name: t("DefaultLayout.meta.title"),
		description: t("DefaultLayout.meta.description"),
		url: String(createUrl({ baseUrl, pathname: withBasePath("/") })),
		inLanguage: locale.value,
		publisher: { "@id": createJsonLdId(baseUrl, "organization") },
	};
	return { "@context": "https://schema.org", "@graph": [organization, website] };
});
</script>
<template>
	<div class="flex min-h-screen flex-col overflow-x-hidden">
		<SkipLink target-id="main-content"> {{ t("DefaultLayout.skip-to-main-content") }} </SkipLink>
		<AppHeader class="shrink-0" />
		<ErrorBoundary> <slot /> </ErrorBoundary>
		<AppFooter class="shrink-0" />
	</div>
</template>
