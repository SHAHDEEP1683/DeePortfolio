import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, ListChecks } from "lucide-react";
import TopicArt from "@/components/learn/topic-art";
import TopicModule from "@/components/learn/topic-module";
import { getTopic, liveTopics } from "@/lib/learn";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return liveTopics.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = getTopic((await params).slug);
  if (!t) return {};
  const title = `${t.title} in Spring Boot, explained visually`;
  return {
    title,
    description: t.tagline,
    alternates: { canonical: `/learn/${t.slug}` },
    openGraph: { title: `${title} | Deep Shah`, description: t.tagline, url: `/learn/${t.slug}`, type: "article" },
  };
}

export default async function TopicPage({ params }: Props) {
  const { slug } = await params;
  const t = getTopic(slug);
  if (!t || t.status !== "live") notFound();
  const i = liveTopics.findIndex((x) => x.slug === slug);
  const next = liveTopics[(i + 1) % liveTopics.length];

  return (
    <div className={`learn-tone-${t.tone}`}>
      <nav className="learn-crumbs" aria-label="Breadcrumb">
        <Link href="/learn">Learn</Link><span>/</span><span>{t.title}</span>
      </nav>

      <header className="learn-topic-hero">
        <div>
          <div className="learn-meta">
            <span className="learn-level">{t.level}</span>
            <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{t.minutes} min</span>
            <span className="inline-flex items-center gap-1"><ListChecks className="h-3.5 w-3.5" />{t.quiz} MCQs</span>
          </div>
          <h1>{t.title}</h1>
          <p className="learn-sub">{t.tagline}</p>
          <ol className="learn-steps" aria-label="In this lesson">
            {t.sections.map((s) => <li key={s}>{s}</li>)}
            <li>Quiz</li>
          </ol>
        </div>
        <figure className="learn-polaroid">
          <div className="learn-polaroid__art"><TopicArt slug={t.slug} /></div>
          <figcaption>press the buttons, watch it happen ↓</figcaption>
        </figure>
      </header>

      <TopicModule slug={t.slug} />

      <nav className="learn-next" aria-label="More topics">
        <Link href="/learn"><ArrowLeft className="h-5 w-5" /><span className="flex-1"><small>Back to</small><b>All topics</b></span></Link>
        {next && next.slug !== t.slug && (
          <Link href={`/learn/${next.slug}`} className={`learn-tone-${next.tone}`}>
            <span><small>Next topic</small><b>{next.title}</b></span><ArrowRight className="h-5 w-5" />
          </Link>
        )}
      </nav>
    </div>
  );
}
