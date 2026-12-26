import { EmailViewer } from "./EmailViewer";

export default async function EmailViewPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <EmailViewer token={token} />;
}
