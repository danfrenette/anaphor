import { SidebarInsetContent, Section, Text, Separator } from "@anaphor/system";

export default function HomePage() {
  return (
    <main
      id="content"
      tabIndex={-1}
      className="min-w-0 px-[var(--anaphor-page-gutter)] py-12 lg:py-14"
    >
      <SidebarInsetContent className="mx-auto max-w-[840px]">
        <article>
          <Section as="header" id="purpose" className="pb-10">
            <div className="flex items-center justify-between gap-6 text-label tracking-[0.08em] text-muted-foreground uppercase">
              <p>00.01 / Contract</p>
              <p>Status / Draft</p>
            </div>
            <Text as="h1" variant="display" className="mt-10">
              Anaphor
            </Text>
            <Text as="p" variant="description" className="mt-3">
              An executable manual for the decisions that make personal software
              coherent.
            </Text>
          </Section>

          <Separator orientation="horizontal" />

          <Section id="principles" className="py-12">
            <p className="text-label tracking-[0.08em] uppercase">
              Principles
            </p>
            <ol className="mt-6 divide-y divide-border border-y border-border">
              <li className="grid gap-2 py-5 sm:grid-cols-[48px_1fr]">
                <span className="text-label text-muted-foreground">01</span>
                <p className="text-body">Prove every rule in running software.</p>
              </li>
              <li className="grid gap-2 py-5 sm:grid-cols-[48px_1fr]">
                <span className="text-label text-muted-foreground">02</span>
                <p className="text-body">
                  Admit components only when a real composition needs them.
                </p>
              </li>
              <li className="grid gap-2 py-5 sm:grid-cols-[48px_1fr]">
                <span className="text-label text-muted-foreground">03</span>
                <p className="text-body">Borrow principles, not identity.</p>
              </li>
            </ol>
          </Section>

        </article>
      </SidebarInsetContent>
    </main>
  );
}
