import { ButtonDemo } from "../../button-demo";

export const metadata = { title: "Button · Anaphor" };

export default function ButtonPage() {
  return <main id="content" tabIndex={-1} className="min-w-0 px-[var(--anaphor-page-gutter)] pb-12"><article className="mx-auto max-w-[840px]"><ButtonDemo standalone /></article></main>;
}
