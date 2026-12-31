import type { Metadata } from "next";
import RetrouverJournalClient from "./RetrouverJournalClient";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://leconomie.info";

export const metadata: Metadata = {
  title: "Retrouver mon journal",
  description: "Retrouvez les journaux déjà achetés en entrant votre numéro de téléphone.",
  alternates: { canonical: `${SITE_URL}/retrouver-mon-journal` },
  robots: { index: false, follow: false },
};

export default function RetrouverMonJournalPage() {
  return <RetrouverJournalClient />;
}
