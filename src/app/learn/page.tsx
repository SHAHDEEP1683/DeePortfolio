import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, ListChecks } from "lucide-react";
import TopicArt from "@/components/learn/topic-art";
import { topics, liveTopics, type Topic } from "@/lib/learn";

const description =
  "Spring Boot explained with animations: transactions, Spring Security and more. Each topic has short theory, working code and a quiz.";

export const metadata: Metadata = {
  title: "Learn Spring Boot by seeing",
  description,
  alternates: { canonical: "/learn" },
  openGraph: { title: "Learn Spring Boot by seeing | Deep Shah", description, url: "/learn" },
};

function Card({ t }: { t: Topic }) {
  const live = t.status === "live";
  const inner = (
    <>
      {!live && <span className="learn-ribbon">Coming soon</span>}
      <div className="learn-card__art"><TopicArt slug={t.slug} /></div>
      <div className="learn-card__body">
        <div className="learn-meta">
          <span className="learn-level">{t.level}</span>
          <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{t.minutes} min</span>
          {t.quiz > 0 && <span className="inline-flex items-center gap-1"><ListChecks className="h-3.5 w-3.5" />{t.quiz} MCQs</span>}
        </div>
        <h2 className="learn-card__title">{t.title}</h2>
        <p className="learn-card__tag">{t.tagline}</p>
        <div className="learn-chips">{t.tags.map((g) => <span key={g} className="learn-chip">{g}</span>)}</div>
        {live && <span className="learn-cta">Start learning <ArrowRight className="h-4 w-4" /></span>}
      </div>
    </>
  );
  return live ? (
    <Link href={`/learn/${t.slug}`} className={`learn-card learn-tone-${t.tone}`}>{inner}</Link>
  ) : (
    <div className={`learn-card is-soon learn-tone-${t.tone}`} aria-label={`${t.title} (coming soon)`}>{inner}</div>
  );
}

export default function LearnPage() {
  const mcqs = liveTopics.reduce((n, t) => n + t.quiz, 0);
  return (
    <>
      <section className="learn-hero">
        <span className="learn-kicker">✦ Learn · Spring Boot</span>
        <h1 className="learn-title">
          Don&apos;t just read Spring Boot. <span className="learn-mark">Watch it run.</span>
        </h1>
        <p className="learn-sub">
          Watch the theory play out, copy the working code, then take the quiz. There is very little text to read.
        </p>
        <div className="learn-stats">
          <span className="learn-stat"><b>{liveTopics.length}</b> interactive topics</span>
          <span className="learn-stat"><b>{mcqs}</b> quiz questions</span>
          <span className="learn-stat"><b>30+</b> animations</span>
          <span className="learn-stat"><b>{topics.length - liveTopics.length}</b> more coming</span>
        </div>
      </section>
      <section className="learn-grid" aria-label="Topics">
        {topics.map((t) => <Card key={t.slug} t={t} />)}
      </section>
    </>
  );
}
