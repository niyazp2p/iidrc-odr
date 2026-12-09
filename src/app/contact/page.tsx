import type { Metadata } from "next";
import { ContactPageContent } from "@/components/sections/ContactPageContent";

export const metadata: Metadata = {
  title: "Contact Us | IIDRC Online Dispute Resolution",
  description:
    "Reach the Institutional & Industrial Dispute Resolution Centre (IIDRC) secretariat to start your online dispute resolution or speak with our team.",
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-iidrc-ivory text-iidrc-navy">
      <ContactPageContent />
    </main>
  );
}