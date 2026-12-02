import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import EnquiryForm from "./enquiry-form";

export const metadata = {
  title: "Plan an Event | Sheeba Dastar Khwan",
  description: "Tell us about your event and request a catering consultation.",
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-cream px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-text-medium hover:text-primary">
          <ArrowLeft className="h-4 w-4" />
          Back to website
        </Link>
        <section className="overflow-hidden rounded-[2rem] border border-border/70 bg-white shadow-[0_30px_90px_-40px_rgba(74,38,12,0.3)]">
          <div className="bg-gradient-to-r from-primary-dark via-primary to-secondary px-7 py-9 text-white sm:px-12 sm:py-12">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm">
              <Sparkles className="h-4 w-4 text-gold" />
              Let&apos;s plan together
            </div>
            <h1 className="font-display text-3xl font-bold sm:text-4xl">Tell us about your event</h1>
            <p className="mt-3 max-w-2xl leading-7 text-white/80">
              Share a few details and our team will follow up about your catering and event needs.
            </p>
          </div>
          <div className="p-6 sm:p-12">
            <EnquiryForm />
          </div>
        </section>
      </div>
    </main>
  );
}
