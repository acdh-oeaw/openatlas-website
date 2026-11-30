import { createUrl } from "@acdh-oeaw/lib";

/**
 * Creates a stable `@id` for a json-ld node, so nodes can reference each other across separate
 * `<script type="application/ld+json">` blocks.
 */
export function createJsonLdId(baseUrl: string, fragment: string): string {
	return `${String(createUrl({ baseUrl, pathname: "/" }))}#${fragment}`;
}

const unsafeCharactersRegex = /[<>&\u2028\u2029]/g;

const unsafeCharacters: Record<string, string> = {
	"<": "\\u003c",
	">": "\\u003e",
	"&": "\\u0026",
	"\u2028": "\\u2028",
	"\u2029": "\\u2029",
};

/**
 * Serializes json-ld for embedding in a `<script type="application/ld+json">` element.
 *
 * Characters which could end the script element or start an html comment (`</script>`, `<!--`) are
 * replaced with json unicode escapes. Unlike html entities, which are not decoded inside
 * `<script>`, these are lossless: json-ld parsers decode them back to the original characters.
 *
 * @see {@link https://www.w3.org/TR/json-ld11/#restrictions-for-contents-of-json-ld-script-elements}
 * @see {@link https://html.spec.whatwg.org/multipage/scripting.html#restrictions-for-contents-of-script-elements}
 */
export function serializeJsonLd(data: unknown): string {
	return JSON.stringify(data).replace(unsafeCharactersRegex, (character) => {
		return unsafeCharacters[character]!;
	});
}
