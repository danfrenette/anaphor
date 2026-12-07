import { Section, Text } from "@anaphor/system";
import { MorphSurfaceDemo } from "../../morph-surface-demo";

export const metadata = { title: "Morph surface · Anaphor" };

export default function MorphSurfacePage() {
  return <main id="content" tabIndex={-1} className="min-w-0 px-[var(--anaphor-page-gutter)] pb-12"><article className="mx-auto max-w-[840px]">
    <Section id="morph-surface" className="py-12">
      <Text as="h1" variant="title">Morph surface</Text>
      <Text as="p" variant="description" className="mt-3">An expanding surface with persistent actions, anchored to the bottom edge. Open the example controls or code to explore its reveal, dismissal, and focus return.</Text>
      <MorphSurfaceDemo />
    </Section>
  </article></main>;
}
