import Footer from "@/components/site/Footer";
import SubPageShell from "@/components/site/SubPageShell";
import { getContent } from "@/lib/content";

export default async function NotesLayout({ children }: { children: React.ReactNode }) {
  const { settings } = await getContent();
  return (
    <SubPageShell section="Study notes" footer={<Footer s={settings} scope="notes" />}>
      {children}
    </SubPageShell>
  );
}
