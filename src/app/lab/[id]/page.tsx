import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LAB_GUIDES } from "@/experiments/guide";
import { EXPERIMENTS } from "@/experiments/registry";
import { EXPERIMENT_IDS, type ExperimentId } from "@/experiments/types";
import { DEFAULT_SESSION_CODE } from "@/lib/session-code";

function resolve(id: string): ExperimentId | null {
  return (EXPERIMENT_IDS as readonly string[]).includes(id) ? (id as ExperimentId) : null;
}

export function generateStaticParams() {
  return EXPERIMENT_IDS.map((id) => ({ id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const id = resolve((await params).id);
  return { title: id ? `${EXPERIMENTS[id].title} · Ehtimal laboratoriyası` : "Ehtimal laboratoriyası" };
}

/** Slayddakı QR kodun hədəfi: laboratoriyanın izahı və canlı iştirak keçidi. */
export default async function LabPage({ params }: { params: Promise<{ id: string }> }) {
  const id = resolve((await params).id);
  if (!id) notFound();
  const def = EXPERIMENTS[id];
  const g = LAB_GUIDES[id];
  const index = EXPERIMENT_IDS.indexOf(id);
  const prev = index > 0 ? EXPERIMENT_IDS[index - 1] : null;
  const next = index < EXPERIMENT_IDS.length - 1 ? EXPERIMENT_IDS[index + 1] : null;

  return (
    <main className="landing lab-page">
      <nav className="crumbs" aria-label="Naviqasiya">
        <Link href="/">← Bütün laboratoriyalar</Link>
      </nav>

      <header className="landing-hero">
        <p className="eyebrow">
          {index + 1}. Laboratoriya · Slayd {g.slide}
        </p>
        <h1>{def.title}</h1>
        <p className="lab-concept-line">{g.concept}</p>
      </header>

      <section className="guide-card goal">
        <h2>Məqsəd</h2>
        <p>{g.goal}</p>
      </section>

      <div className="cta-row">
        <Link className="btn-link primary" href={`/j/${DEFAULT_SESSION_CODE}`}>
          Canlı iştirak et
        </Link>
        <Link className="btn-link" href={`/s/${DEFAULT_SESSION_CODE}?demo&exp=${id}`}>
          Avtonom demonu aç
        </Link>
      </div>
      <p className="section-lead">
        "Canlı iştirak et" səhifəsini açıq saxlayın: təqdimatçı bu laboratoriyanı başladanda telefonunuzda özü açılacaq.
      </p>

      <section className="guide-card">
        <h2>Sən nə edirsən?</h2>
        <ol className="steps">
          {g.audienceSteps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </section>

      <section className="guide-card">
        <h2>Sınaq necə aparılır?</h2>
        <p className="trial-text">
          <strong>Canlı (auditoriya): </strong>
          {g.trial}
        </p>
        <p className="trial-text">
          <strong>Avtonom (kompüter): </strong>
          {g.autoTrial}
        </p>
      </section>

      <section className="guide-card">
        <h2>Necə hesablayırıq?</h2>
        <ul className="method">
          {g.formulas.map((f) => (
            <li key={f.formula}>
              <span className="formula math">{f.formula}</span>
              <span className="meaning">{f.meaning}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="guide-card">
        <h2>Ekranda nəyə bax?</h2>
        <ul className="bullets">
          {g.watchFor.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>

      <section className="guide-card conclusion">
        <h2>Gözlənilən nəticə</h2>
        <p>{g.conclusion}</p>
      </section>

      <details className="guide-card presenter">
        <summary>Təqdimatçı üçün: necə aparmalı</summary>
        <ol className="steps">
          {g.presenterSteps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <p className="trial-text">
          <strong>Məşq</strong> qutusu (avtonom idarədə): təsadüfi generator sabit toxumla işləyir, &quot;Yenidən başlat&quot;-dan sonra eyni nəticələr
          təkrarlanır - məşq etmək üçündür. Real çıxışda söndürün. <strong>Sıfırla</strong>: Auditoriya rejimində cavabları, Avtonomda
          simulyasiyanı, Hər ikisində hər ikisini sıfırlayır.
        </p>
      </details>

      <nav className="lab-pager" aria-label="Digər laboratoriyalar">
        {prev ? <Link href={`/lab/${prev}`}>← {EXPERIMENTS[prev].title}</Link> : <span />}
        {next ? <Link href={`/lab/${next}`}>{EXPERIMENTS[next].title} →</Link> : <span />}
      </nav>
    </main>
  );
}
