import { assert, createUrl, removeTrailingSlash } from "@acdh-oeaw/lib";

import { locales } from "@/config/i18n.config";
import { expect, test } from "~/e2e/lib/test";

assert(
	process.env.NUXT_PUBLIC_APP_BASE_URL,
	"Missing NUXT_PUBLIC_APP_BASE_URL environment variable.",
);

const baseUrl = process.env.NUXT_PUBLIC_APP_BASE_URL;

test.describe("metadata", () => {
	test("should set a canonical url", async ({ createIndexPage }) => {
		for (const locale of locales) {
			const { indexPage } = await createIndexPage(locale);
			await indexPage.goto();

			// oxlint-disable-next-line playwright/no-raw-locators
			const canonicalUrl = indexPage.page.locator('link[rel="canonical"]');
			await expect(canonicalUrl).toHaveAttribute(
				"href",
				removeTrailingSlash(String(createUrl({ baseUrl, pathname: "/" }))),
			);
		}
	});

	test("should set document title on not-found page", async ({ createI18n, page }) => {
		const i18nEn = await createI18n("en");
		await page.goto("/unknown");
		await expect(page).toHaveTitle(
			[i18nEn.t("NotFoundPage.meta.title"), i18nEn.t("DefaultLayout.meta.title")].join(" | "),
		);

		// const i18nDe = await createI18n("de");
		// await page.goto("/de/unknown");
		// await expect(page).toHaveTitle(
		// 	[i18nDe.t("NotFoundPage.meta.title"), i18nDe.t("DefaultLayout.meta.title")].join(" | "),
		// );
	});

	test("should disallow indexing of not-found page", async ({ page }) => {
		for (const pathname of ["/unknown", "/de/unknown"]) {
			await page.goto(pathname);

			// oxlint-disable-next-line playwright/no-raw-locators
			const ogTitle = page.locator('meta[name="robots"]');
			await expect(ogTitle).toHaveAttribute("content", "noindex");
		}
	});

	test("should set page metadata", async ({ createIndexPage }) => {
		for (const locale of locales) {
			const { indexPage, i18n } = await createIndexPage(locale);
			await indexPage.goto();
			const { page } = indexPage;

			expect(i18n.t("DefaultLayout.meta.title")).toBeTruthy();
			expect(i18n.t("DefaultLayout.meta.description")).toBeTruthy();

			// oxlint-disable-next-line playwright/no-raw-locators
			const ogType = page.locator('meta[property="og:type"]');
			await expect(ogType).toHaveAttribute("content", "website");

			// const googleSiteVerification = page.locator('meta[name="google-site-verification"]');
			// await expect(googleSiteVerification).toHaveAttribute("content", "");

			await expect(page).toHaveTitle(
				[i18n.t("IndexPage.meta.title"), i18n.t("DefaultLayout.meta.title")].join(" | "),
			);

			// oxlint-disable-next-line playwright/no-raw-locators
			const metaDescription = page.locator('meta[name="description"]');
			await expect(metaDescription).toHaveAttribute(
				"content",
				i18n.t("DefaultLayout.meta.description"),
			);

			// oxlint-disable-next-line playwright/no-raw-locators
			const ogTitle = page.locator('meta[property="og:title"]');
			await expect(ogTitle).toHaveAttribute("content", i18n.t("IndexPage.meta.title"));

			// oxlint-disable-next-line playwright/no-raw-locators
			const ogDescription = page.locator('meta[property="og:description"]');
			await expect(ogDescription).toHaveAttribute(
				"content",
				i18n.t("DefaultLayout.meta.description"),
			);

			// oxlint-disable-next-line playwright/no-raw-locators
			const ogUrl = page.locator('meta[property="og:url"]');
			await expect(ogUrl).toHaveAttribute(
				"content",
				removeTrailingSlash(String(createUrl({ baseUrl, pathname: "/" }))),
			);

			// oxlint-disable-next-line playwright/no-raw-locators
			const ogLocale = page.locator('meta[property="og:locale"]');
			await expect(ogLocale).toHaveAttribute("content", locale);
		}
	});

	test("should add json+ld metadata", async ({ createIndexPage }) => {
		for (const locale of locales) {
			const { indexPage, i18n } = await createIndexPage(locale);
			await indexPage.goto();

			// oxlint-disable-next-line playwright/no-raw-locators
			const metadata = await indexPage.page
				.locator('script[type="application/ld+json"]')
				.textContent();

			// characters which could break out of the script element must be escaped.
			expect(metadata).not.toMatch(/[<>&]/);

			const jsonLd = JSON.parse(metadata!) as { "@context": string; "@graph": Array<object> };
			const organizationId = `${String(createUrl({ baseUrl, pathname: "/" }))}#organization`;

			expect(jsonLd["@context"]).toBe("https://schema.org");
			expect(jsonLd["@graph"]).toContainEqual(
				expect.objectContaining({
					"@type": "Organization",
					"@id": organizationId,
					name: i18n.t("DefaultLayout.meta.title"),
				}),
			);
			expect(jsonLd["@graph"]).toContainEqual(
				expect.objectContaining({
					"@type": "WebSite",
					name: i18n.t("DefaultLayout.meta.title"),
					description: i18n.t("DefaultLayout.meta.description"),
					inLanguage: locale,
					publisher: { "@id": organizationId },
				}),
			);
		}
	});

	test("should serve an open-graph image", async ({ createIndexPage, request }) => {
		for (const locale of locales) {
			const imagePath = `/${locale}/opengraph-image.png`;

			const { indexPage } = await createIndexPage(locale);
			await indexPage.goto();

			// oxlint-disable-next-line playwright/no-raw-locators
			await expect(indexPage.page.locator('meta[property="og:image"]')).toHaveAttribute(
				"content",
				expect.stringContaining(String(createUrl({ baseUrl, pathname: imagePath }))),
			);

			const response = await request.get(imagePath);
			const status = response.status();
			const contentType = response.headers()["content-type"];

			expect(status).toBe(200);
			expect(contentType).toBe("image/png");
		}
	});
});
