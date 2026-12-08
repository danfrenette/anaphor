import { WorkspaceShellDemo } from "../../workspace-shell-demo";

export const metadata = { title: "Workspace shell · Anaphor" };

export default function ReferencePage() {
  return <main id="content" tabIndex={-1} className="min-w-0 px-[var(--anaphor-page-gutter)] pb-12"><article className="mx-auto max-w-[840px]"><WorkspaceShellDemo /></article></main>;
}
