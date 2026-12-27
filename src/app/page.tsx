import BlurFade from "@/components/magicui/blur-fade";
import BlurFadeText from "@/components/magicui/blur-fade-text";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DATA } from "@/data/resume";
import Link from "next/link";
import Image from "next/image";
import Markdown from "react-markdown";
import ContactSection from "@/components/section/contact-section";
import ProjectsSection from "@/components/section/projects-section";
import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": `${DATA.url}/rss.xml`,
    },
  },
};

const BLUR_FADE_DELAY = 0.04;

const FAQS = [
  {
    question: "What do you do?",
    answer:
      "I'm a software developer who builds web and mobile applications with React, Next.js, and React Native. I graduated with a B.Sc. in Computer Science in 2026 and I'm currently looking for a software developer role.",
  },
  {
    question: "Which technologies do you work with?",
    answer:
      "I work with JavaScript, TypeScript, React, Next.js, React Native, Node.js, and Express, with PostgreSQL, Supabase, and MongoDB for data. I also use Tailwind CSS, Git, Docker, and Vercel, and I've integrated APIs like OpenAI and Claude.",
  },
  {
    question: "How can I get in touch?",
    answer: `Email ${DATA.contact.email} or connect on LinkedIn at linkedin.com/in/amalrxj. I'm currently based in ${DATA.location} for job and internship opportunities.`,
  },
];

export default function Page() {
  const faqSchema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  }).replace(/</g, "\\u003c");

  return (
    <main className="min-h-dvh flex flex-col gap-14 relative">
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: faqSchema }}
      />
      <section id="hero">
        <div className="mx-auto w-full max-w-2xl space-y-8">
          <div className="gap-2 gap-y-6 flex flex-col md:flex-row justify-between">
            <div className="order-2 flex flex-col gap-3 md:order-1">
              <BlurFadeText
                as="p"
                delay={BLUR_FADE_DELAY}
                className="text-xs font-semibold tracking-[0.22em] text-muted-foreground uppercase"
                yOffset={8}
                text="Software Developer"
              />
              <BlurFadeText
                as="h1"
                delay={BLUR_FADE_DELAY * 1.5}
                className="text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl"
                yOffset={8}
                text="Hi, I'm Amal."
              />
              <BlurFadeText
                className="max-w-140 text-base leading-relaxed text-muted-foreground md:text-lg"
                delay={BLUR_FADE_DELAY * 2}
                text={DATA.description}
              />
              <BlurFade delay={BLUR_FADE_DELAY * 2.5}>
                <p className="text-sm text-muted-foreground/90">
                  Based in{" "}
                  <span className="font-medium text-foreground">{DATA.location}</span>
                  {" "}· open to software developer roles & internships
                </p>
              </BlurFade>
            </div>
            <BlurFade delay={BLUR_FADE_DELAY} className="order-1 md:order-2">
              <Avatar className="size-24 md:size-32 border rounded-full shadow-lg ring-4 ring-muted">
                <Image
                  src={DATA.avatarUrl}
                  alt={DATA.name}
                  width={128}
                  height={128}
                  sizes="(max-width: 768px) 96px, 128px"
                  loading="eager"
                  className="aspect-square h-auto w-24 rounded-full object-cover md:w-32"
                />
                <AvatarFallback>{DATA.initials}</AvatarFallback>
              </Avatar>
            </BlurFade>
          </div>
        </div>
      </section>
      <section id="about">
        <div className="flex min-h-0 flex-col gap-y-4">
          <BlurFade delay={BLUR_FADE_DELAY * 3}>
            <h2 className="text-xl font-bold">About</h2>
          </BlurFade>
          <BlurFade delay={BLUR_FADE_DELAY * 4}>
            <div className="prose max-w-full text-pretty font-sans leading-relaxed text-muted-foreground dark:prose-invert">
              <Markdown>{DATA.summary}</Markdown>
            </div>
          </BlurFade>
        </div>
      </section>
      <section id="education">
        <div className="flex min-h-0 flex-col gap-y-6">
          <BlurFade delay={BLUR_FADE_DELAY * 7}>
            <h2 className="text-xl font-bold">Education</h2>
          </BlurFade>
          <div className="flex flex-col gap-8">
            {DATA.education.map((education, index) => (
              <BlurFade
                key={education.school}
                delay={BLUR_FADE_DELAY * 8 + index * 0.05}
              >
                <Link
                  href={education.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-x-3 justify-between group"
                >
                  <div className="flex items-center gap-x-3 flex-1 min-w-0">
                    {education.logoUrl ? (
                      <Image
                        src={education.logoUrl}
                        alt={education.school}
                        width={40}
                        height={40}
                        sizes="40px"
                        className="aspect-square h-auto w-8 md:w-10 p-1 border rounded-full shadow ring-2 ring-border overflow-hidden object-contain flex-none"
                      />
                    ) : (
                      <div className="size-8 md:size-10 p-1 border rounded-full shadow ring-2 ring-border bg-muted flex-none" />
                    )}
                    <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                      <div className="font-semibold leading-none flex items-center gap-2">
                        {education.school}
                        <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" aria-hidden />
                      </div>
                      <div className="font-sans text-sm text-muted-foreground">
                        {education.degree}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-xs tabular-nums text-muted-foreground text-right flex-none">
                    <span>
                      {education.start}
                      {education.end ? ` - ${education.end}` : ""}
                    </span>
                  </div>
                </Link>
              </BlurFade>
            ))}
          </div>
        </div>
      </section>
      <section id="skills">
        <div className="flex min-h-0 flex-col gap-y-4">
          <BlurFade delay={BLUR_FADE_DELAY * 9}>
            <h2 className="text-xl font-bold">Skills</h2>
          </BlurFade>
          <div className="flex flex-wrap gap-2">
            {DATA.skills.map((skill, id) => (
              <BlurFade key={skill.name} delay={BLUR_FADE_DELAY * 10 + id * 0.05}>
                <div className="border bg-background border-border ring-2 ring-border/20 rounded-xl h-8 w-fit px-4 flex items-center gap-2">
                  <Image
                    src={skill.logo}
                    alt=""
                    aria-hidden
                    width={16}
                    height={16}
                    sizes="16px"
                    className="aspect-square h-auto w-4 rounded overflow-hidden object-contain"
                  />
                  <span className="text-foreground text-sm font-medium">{skill.name}</span>
                </div>
              </BlurFade>
            ))}
          </div>
        </div>
      </section>
      <section id="projects">
        <BlurFade delay={BLUR_FADE_DELAY * 11}>
          <ProjectsSection />
        </BlurFade>
      </section>
      <section id="faq">
        <div className="flex min-h-0 flex-col gap-y-4">
          <BlurFade delay={BLUR_FADE_DELAY * 13}>
            <h2 className="text-xl font-bold">Frequently asked questions</h2>
          </BlurFade>
          <div className="flex flex-col gap-6">
            {FAQS.map((faq, index) => (
              <BlurFade key={faq.question} delay={BLUR_FADE_DELAY * 14 + index * 0.05}>
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-semibold text-foreground">{faq.question}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              </BlurFade>
            ))}
          </div>
        </div>
      </section>
      <section id="contact">
        <BlurFade delay={BLUR_FADE_DELAY * 16}>
          <ContactSection />
        </BlurFade>
      </section>
    </main>
  );
}
