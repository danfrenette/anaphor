import { UploadDemo } from "../../uploads/upload-demo";

export const metadata = { title: "File upload · Anaphor" };

export default function ReferencePage() {
  return <main id="content" tabIndex={-1} className="min-w-0 px-[var(--anaphor-page-gutter)] pb-12"><article className="mx-auto max-w-[840px]"><UploadDemo /></article></main>;
}
