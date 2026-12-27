import Link from "next/link";
import { AmbientContactGrid } from "@/components/holiday/ambient-contact-grid";
import { FestiveGiftAccent } from "@/components/holiday/festive-gift-accent";
import { NewYearNote } from "@/components/holiday/new-year-note";
import { DATA } from "@/data/resume";

export default function ContactSection() {
  return (
    <div className="border rounded-xl p-10 relative">
      <div className="absolute -top-4 border bg-primary z-10 rounded-xl px-4 py-1 left-1/2 -translate-x-1/2">
        <span className="text-background text-sm font-medium">Contact</span>
      </div>
      <div className="absolute inset-0 top-0 left-0 right-0 h-1/2 rounded-xl overflow-hidden">
        <AmbientContactGrid />
      </div>
      <div className="relative flex flex-col items-center gap-4 text-center">
        <div className="relative">
          <FestiveGiftAccent />
          <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">
            Get in Touch
          </h2>
        </div>
        <NewYearNote />
        <p className="mx-auto max-w-lg text-muted-foreground text-balance">
          Want to chat? Shoot me an email at{" "}
          <Link
            href={`mailto:${DATA.contact.email}`}
            className="font-medium text-foreground underline decoration-foreground/40 underline-offset-4 hover:decoration-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm"
          >
            {DATA.contact.email}
          </Link>{" "}
          or connect with me on{" "}
          <Link
            href={DATA.contact.social.LinkedIn.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-foreground underline decoration-foreground/40 underline-offset-4 hover:decoration-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm"
          >
            LinkedIn
          </Link>
          . I&apos;ll get back to you whenever I can.
        </p>
      </div>
    </div>
  );
}

