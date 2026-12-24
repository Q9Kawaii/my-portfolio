import SubPageShell from "@/components/site/SubPageShell";

export default function NotesLayout({ children }: { children: React.ReactNode }) {
  return <SubPageShell section="Study notes">{children}</SubPageShell>;
}
