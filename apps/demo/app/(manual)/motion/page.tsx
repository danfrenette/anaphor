import { Section, Text } from "@anaphor/system";
export const metadata = { title: "Motion · Anaphor" };
export default function MotionPage() { return <main id="content" tabIndex={-1} className="min-w-0 px-[var(--anaphor-page-gutter)] pb-12"><article className="mx-auto max-w-[840px]">          <Section id="motion" className="py-12">
            <Text as="h1" variant="title">Motion</Text>
            <Text as="p" variant="description" className="mt-6">
              Motion explains feedback, causality, continuity, or spatial
              relationships. If it explains none of these, remove it.
            </Text>
          </Section>

</article></main>; }
