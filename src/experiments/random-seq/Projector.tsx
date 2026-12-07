"use client";

import { AnimatedNumber } from "@/components/charts/AnimatedNumber";
import { BarChart, type Bar } from "@/components/charts/BarChart";
import { Legend } from "@/components/charts/Legend";
import { conclusionState, KeyNumber, Stage, type Conclusion } from "@/components/projector/Stage";
import { formatDecimal, formatInt, formatPercent } from "@/lib/format";
import type { ProjectorProps } from "../ui-types";
import { MAX_RUN_BUCKET, type SequenceSummary, type SequenceView } from "./definition";

const shares = (h: readonly number[]) => {
  const total = h.reduce((s, v) => s + v, 0);
  return h.map((v) => (total > 0 ? v / total : 0));
};

const meanRun = (h: readonly number[]) => {
  const total = h.reduce((s, v) => s + v, 0);
  return total > 0 ? h.reduce((s, v, i) => s + v * i, 0) / total : null;
};

function Sequence({ value }: { value: string }) {
  return (
    <p className="sequence" aria-label={`Ardıcıllıq ${value}`}>
      {[...value].map((c, i) => (
        <span key={i} className={c === "G" ? "flip flip-g" : "flip flip-r"}>
          {c}
        </span>
      ))}
    </p>
  );
}

export function RandomSeqProjector({ audience, sim, mode, fast }: ProjectorProps<SequenceView, SequenceSummary>) {
  const showAudience = mode !== "auto" && audience;
  const showSim = mode !== "audience" && sim;
  const expectedRuns = audience?.expectedRuns ?? sim?.expectedRuns ?? [];
  const audRuns = showAudience ? shares(audience.runHistogram) : null;
  const simRuns = showSim ? shares(sim.runHistogram) : null;

  const runGroups = Array.from({ length: MAX_RUN_BUCKET }, (_, k) => k + 1).map((k) => ({
    id: String(k),
    label: k === MAX_RUN_BUCKET ? `${k}+` : String(k),
    bars: [
      audRuns ? ({ id: `a${k}`, label: "", value: audRuns[k], color: "var(--series-audience)" } as Bar) : null,
      simRuns ? ({ id: `s${k}`, label: "", value: simRuns[k], color: "var(--series-sim)", hatched: true } as Bar) : null,
    ].filter((b): b is Bar => b !== null),
  }));

  const audMean = showAudience ? meanRun(audience.runHistogram) : null;
  const expectedMean = expectedRuns.reduce((s, p, i) => s + p * i, 0);
  const audLong = audRuns ? audRuns.slice(4).reduce((s, v) => s + v, 0) : null;
  const expectedLong = expectedRuns.slice(4).reduce((s, v) => s + v, 0);

  const takeaway: string | null = null;
  const conclusion: Conclusion = (() => {
    const parts: string[] = [];
    let count = 0;
    if (showAudience && audience.n > 0 && audMean !== null && audLong !== null) {
      count = audience.n;
      const human = audLong < expectedLong - 0.1 ? "İnsanlar uzun seriyalardan qaçır - əl ilə yazılan ardıcıllıq 'çox düzgün' görünür." : "Ardıcıllıqlarınız həqiqi təsadüfə yaxındır.";
      parts.push(
        `${formatInt(audience.n)} ardıcıllıqda orta ən uzun seriya ${formatDecimal(audMean, 1)}, həqiqi təsadüfdə ${formatDecimal(expectedMean, 1)}. 4+ seriya: sizdə ${formatPercent(audLong, 0)}, təsadüfdə ${formatPercent(expectedLong, 0)}. ${human}`,
      );
    }
    const simMean = showSim ? meanRun(sim.runHistogram) : null;
    if (showSim && sim.n > 0 && simMean !== null && simRuns) {
      count = count || sim.n;
      const simLong = simRuns.slice(4).reduce((s, v) => s + v, 0);
      parts.push(
        `Kompüter ${formatInt(sim.n)} təsadüfi ardıcıllıq yaratdı: orta ən uzun seriya ${formatDecimal(simMean, 1)} (nəzəri ${formatDecimal(expectedMean, 1)}), 4+ seriya ${formatPercent(simLong, 0)} (nəzəri ${formatPercent(expectedLong, 0)}).`,
      );
    }
    if (showSim && sim.accuracy !== null && sim.trained > 0) {
      count = count || sim.trained;
      parts.push(`Klassifikator ${formatInt(sim.trained)} nümunədən öyrənib insan və təsadüfi ardıcıllıqları ${formatPercent(sim.accuracy, 0)} dəqiqliklə ayırır.`);
    }
    if (parts.length === 0)
      return {
        state: "waiting",
        text:
          showSim && !showAudience
            ? "\"Başlat\" basın: kompüter təsadüfi ardıcıllıqlar yaradacaq və klassifikator öyrənəcək."
            : "Telefonda təsadüfi görünən G/R ardıcıllığı yazın: seriyaların uzunluğu burada həqiqi təsadüflə müqayisə ediləcək.",
      };
    return { n: count, state: count >= 20 ? "stable" : "forming", text: parts.join(" ") };
  })();

  return (
    <Stage
      instruction="Ən uzun seriya: ardıcıl eyni nəticələrin maksimal sayı (məs. GGGG → 4)."
      hero={
        <div className="hero-split">
          <div>
            <p className="chart-title">Ən uzun seriyanın paylanması</p>
            <BarChart
              ariaLabel="Ən uzun seriyanın paylanması: auditoriya, simulyasiya və dəqiq ehtimallar"
              yMax={0.6}
              yFormat={(v) => formatPercent(v, 0)}
              expected={Array.from({ length: MAX_RUN_BUCKET }, (_, k) => expectedRuns[k + 1] ?? 0)}
              expectedLabel="dəqiq ehtimal"
              groups={runGroups}
            />
          </div>
          {showSim && sim.latest && (
            <div>
              <p className="chart-title">Son təsadüfi ardıcıllıq (kompüter)</p>
              <Sequence value={sim.latest} />
            </div>
          )}
          {showAudience && audience.sequences[0] && (
            <div>
              <p className="chart-title">Son auditoriya ardıcıllığı</p>
              <Sequence value={audience.sequences[0]} />
            </div>
          )}
        </div>
      }
      side={
        <>
          <div className="key-row">
            {showAudience && (
              <KeyNumber label="auditoriya ardıcıllığı">
                <AnimatedNumber value={audience.n} format={formatInt} fast={fast} />
              </KeyNumber>
            )}
            {showSim && (
              <KeyNumber label="təsadüfi ardıcıllıq" tone="sim">
                <AnimatedNumber value={sim.n} format={formatInt} fast={fast} />
              </KeyNumber>
            )}
          </div>
          <p className="identity">
            Orta ən uzun seriya: təsadüfi {formatDecimal(expectedMean, 1)}
            {audMean !== null && <>, auditoriya {formatDecimal(audMean, 1)}</>}
          </p>
          {showSim && (
            <KeyNumber label="klassifikatorun dəqiqliyi" tone="truth" detail={sim.audienceCount > 0 ? `${sim.audienceCount} insan ardıcıllığı üzərində öyrənir` : "Auditoriya ardıcıllığı gözlənilir"}>
              {sim.accuracy !== null ? formatPercent(sim.accuracy, 0) : "-"}
            </KeyNumber>
          )}
          <Legend
            items={[
              { kind: "reference", label: "dəqiq ehtimal (sikkə)" },
              ...(showAudience ? [{ kind: "swatch" as const, color: "var(--series-audience)", label: "Auditoriya" }] : []),
              ...(showSim ? [{ kind: "swatch" as const, color: "var(--series-sim)", hatched: true, label: "Simulyasiya" }] : []),
            ]}
          />
        </>
      }
      takeaway={takeaway}
      conclusion={conclusion}
    />
  );
}
