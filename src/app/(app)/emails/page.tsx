import { PageHeader } from "@/components/ui/PageHeader";
import { EmailPanel } from "./EmailPanel";

export default function EmailsPage() {
  return (
    <>
      <PageHeader title="Painel de E-mails" description="Monitore suas contas de email em tempo real via Hotmail007" />
      <EmailPanel />
    </>
  );
}
