import Link from "next/link";
import { EXPERIMENTS } from "@/experiments/registry";
import { LAB_FLOW, LAB_GUIDES, LAB_PURPOSE, MODE_HELP } from "@/experiments/guide";
import { EXPERIMENT_IDS } from "@/experiments/types";
import { DEFAULT_SESSION_CODE } from "@/lib/session-code";

export default function HomePage() {
  return (
    <main className="landing">
      <header className="landing-hero">
        <p className="eyebrow">Tədqiqat analitikası · Hadisələrdə əsas anlayışlar</p>
        <h1>Ehtimal laboratoriyası</h1>
        <p className="landing-lead">{LAB_PURPOSE}</p>
        <div className="cta-row">
          <Link className="btn-link primary" href={`/j/${DEFAULT_SESSION_CODE}`}>
            Canlı iştirak et
          </Link>
          <a className="btn-link" href="#labs">
            Laboratoriyalar
          </a>
        </div>
      </header>

      <section className="landing-section" aria-labelledby="flow-title">
        <h2 id="flow-title">Necə aparılır?</h2>
        <ol className="flow">
          {LAB_FLOW.map((step, i) => (
            <li key={step.title}>
              <span className="flow-num">{i + 1}</span>
              <strong>{step.title}</strong>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="landing-section" aria-labelledby="modes-title">
        <h2 id="modes-title">Üç rejim</h2>
        <ul className="mode-list">
          {MODE_HELP.map((m) => (
            <li key={m.title}>
              <strong>{m.title}</strong>
              <p>{m.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="landing-section" id="labs" aria-labelledby="labs-title">
        <h2 id="labs-title">Laboratoriyalar</h2>
        <p className="section-lead">Hər laboratoriya təqdimatın bir slaydına bağlıdır. Kartı açın: məqsəd, addımlar və nəyə baxmaq lazım olduğu yazılıb.</p>
        <ul className="lab-grid">
          {EXPERIMENT_IDS.map((id, i) => {
            const g = LAB_GUIDES[id];
            return (
              <li key={id}>
                <Link className="lab-card" href={`/lab/${id}`}>
                  <span className="lab-meta">
                    {i + 1}. Laboratoriya · Slayd {g.slide}
                  </span>
                  <strong>{EXPERIMENTS[id].title}</strong>
                  <span className="lab-concept">{g.concept}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="landing-section" aria-labelledby="presenter-title">
        <h2 id="presenter-title">Təqdimatçı üçün</h2>
        <nav className="landing-links" aria-label="Təqdimatçı keçidləri">
          <Link className="landing-card" href={`/s/${DEFAULT_SESSION_CODE}?admin`}>
            <strong>Proyektor ekranı</strong>
            <span>QR kod, canlı nəticələr və idarəetmə (admin açarı tələb olunur)</span>
          </Link>
          <Link className="landing-card" href={`/s/${DEFAULT_SESSION_CODE}?demo`}>
            <strong>Demo</strong>
            <span>İnternetsiz, yalnız avtonom rejim - məşq üçün</span>
          </Link>
        </nav>
        <p className="section-lead">
          Klaviatura: ←/→ eksperiment, R cavab, C səsvermə aç/bağla, Q QR, I izah, Boşluq avtonom başlat/dayandır.
        </p>
      </section>
    </main>
  );
}
