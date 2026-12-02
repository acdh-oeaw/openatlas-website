import type { Graph, Thing, WithContext } from "schema-dts";

export function useJsonLd(data: MaybeRefOrGetter<Graph | WithContext<Thing>>): void {
	useHead({
		script: computed(() => {
			return [
				{
					type: "application/ld+json",
					innerHTML: serializeJsonLd(toValue(data)),
				},
			];
		}),
	});
}
