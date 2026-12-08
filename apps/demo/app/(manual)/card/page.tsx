import { CardDemo } from "../../card-demo";

export const metadata = { title: "Card · Anaphor" };

export default function ReferencePage() {
  return <main id="content" tabIndex={-1} className="min-w-0 px-[var(--anaphor-page-gutter)] pb-12"><article className="mx-auto max-w-[840px]"><CardDemo /></article></main>;
}
