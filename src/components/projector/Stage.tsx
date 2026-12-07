import type { ReactNode } from "react";
import { formatInt } from "@/lib/format";

/**
 * Canlı nəticə: hər yeni məlumatla yenidən hesablanır.
 * waiting - hələ məlumat yoxdur; forming - az məlumat, nəticə dəyişə bilər; stable - n kifayət qədər böyükdür.
 */
export interface Conclusion {
  text: string;
  n?: number;
  state: "waiting" | "forming" | "stable";
}

/** n-ə görə nəticənin etibarlılıq vəziyyəti (eşiklər eksperimentə görə dəyişə bilər). */
export function conclusionState(n: number, forming = 1, stable = 30): Conclusion["state"] {
  return n < forming ? "waiting" : n < stable ? "forming" : "stable";
}

const STATE_LABEL: Record<Conclusion["state"], string> = {
  waiting: "məlumat gözlənilir",
  forming: "formalaşır - dəyişə bilər",
  stable: "sabitləşib",
};

function ConclusionCard({ conclusion }: { conclusion: Conclusion }) {
  return (
    <section className={`live-conclusion state-${conclusion.state}`} aria-live="polite" aria-label="Canlı nəticə">
      <p className="conclusion-head">
        <span className="conclusion-title">Nəticə</span>
        {conclusion.n !== undefined && conclusion.state !== "waiting" && <span className="conclusion-n">n = {formatInt(conclusion.n)}</span>}
        <span className="conclusion-state">{STATE_LABEL[conclusion.state]}</span>
      </p>
      <p className="conclusion-text">{conclusion.text}</p>
    </section>
  );
}

/**
 * Eksperimentin ekran sahəsi: solda əsas vizual (hero), sağda əsas rəqəmlər,
 * altda bir cümləlik nəticə. Ekran sürüşmür - hər şey 100dvh şəbəkəsinə sığır.
 */
export function Stage({
  hero,
  side,
  instruction,
  takeaway,
  toolbar,
  conclusion,
}: {
  hero: ReactNode;
  side: ReactNode;
  instruction?: string;
  takeaway?: string | null;
  /** Canlı nəticə kartı (sağ panelin altında). */
  conclusion?: Conclusion | null;
  toolbar?: ReactNode;
}) {
  return (
    <div className="stage">
      <section className="hero" aria-label="Əsas vizual">
        {(instruction || toolbar) && (
          <div className="hero-top">
            {instruction && <p className="instruction">{instruction}</p>}
            {toolbar}
          </div>
        )}
        <div className="hero-body">{hero}</div>
      </section>
      <aside className="side">
        {side}
        {conclusion && <ConclusionCard conclusion={conclusion} />}
      </aside>
      {takeaway && (
        <p className="takeaway" role="status">
          {takeaway}
        </p>
      )}
    </div>
  );
}

/** Böyük, arxa cərgədən oxunan rəqəm kartı. */
export function KeyNumber({
  label,
  children,
  detail,
  tone,
}: {
  label: ReactNode;
  children: ReactNode;
  detail?: ReactNode;
  tone?: "a" | "b" | "sim" | "truth" | "correct";
}) {
  return (
    <div className={`key-number ${tone ? `tone-${tone}` : ""}`}>
      <p className="key-label">{label}</p>
      <p className="key-value">{children}</p>
      {detail && <p className="key-detail">{detail}</p>}
    </div>
  );
}

/** Kiçik seçim düymələri (məs. hadisə seçicisi, əməliyyat dəyişdiricisi). */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  label: string;
}) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={o.id === value} className={o.id === value ? "active" : ""} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
