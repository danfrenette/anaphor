"use client";

import { ContentSections, Section, useContentSections } from "@anaphor/system";
import { useRef } from "react";

const sections = ["purpose", "principles", "color", "motion", "typography", "button", "input", "workspace-shell"];

function FixtureIndex() {
  const { activeId } = useContentSections();
  return <nav aria-label="Fixture index">{sections.map(id => <a key={id} href={`#${id}`} aria-current={activeId === id ? "page" : undefined}>{id}</a>)}</nav>;
}

export default function SectionsFixture() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  return <ContentSections defaultScope scrollContainerRef={scrollContainerRef} className="[--anaphor-section-offset:32px]">
    <FixtureIndex />
    <div ref={scrollContainerRef} data-section-scroller className="h-[50dvh] overflow-y-auto">
      {sections.map(id => <Section key={id} id={id} className="min-h-[60dvh] p-8">
        <h2>{id}</h2>
        {id === "input" ? <label>Example input<input /></label> : <a href={`#${id}`}>Read {id}</a>}
      </Section>)}
    </div>
  </ContentSections>;
}
