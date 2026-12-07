"use client";

import { AnimatedNumber } from "@/components/charts/AnimatedNumber";
import { BarChart } from "@/components/charts/BarChart";
import { conclusionState, KeyNumber, Stage, type Conclusion } from "@/components/projector/Stage";
import { formatInt, formatPercent } from "@/lib/format";
import { joinAz, rank } from "../conclusion-text";
import type { ProjectorProps } from "../ui-types";
import { ANSWER_LABELS, optionsFor, QUIZ, type EventTypesSummary, type GeneratedExample, type QuizItem, type QuizView } from "./definition";
import { OmegaTokens } from "./OmegaTokens";

const setText = (s: readonly number[]) => (s.length === 0 ? "∅" : `{${s.join(", ")}}`);

function ItemVisual({ item }: { item: QuizItem }) {
  return item.kind === "single" ? (
    <OmegaTokens a={item.event} label={`Hadisə: ${setText(item.event)}`} />
  ) : (
    <OmegaTokens a={item.a.set} b={item.b.set} label={`A = ${setText(item.a.set)}, B = ${setText(item.b.set)}`} />
  );
}

function QuizPanel({ view, step, revealed }: { view: QuizView | null; step: number; revealed: boolean }) {
  const item = QUIZ[step];
  const dist = view?.distributions?.[step];
  const options = optionsFor(item);
  const n = dist ? options.reduce((s, o) => s + dist[o], 0) : 0;
  return (
    <div className="hero-split">
      <div className="quiz-prompt">
        <p className="quiz-number">Sual {step + 1} / {QUIZ.length}</p>
        <p className="quiz-text">{item.prompt}</p>
        {revealed && <ItemVisual item={item} />}
      </div>
      <BarChart
        ariaLabel="Cavabların paylanması"
        yMax={1}
        yFormat={(v) => formatPercent(v, 0)}
        valueFormat={(v) => formatPercent(v, 0)}
        groups={options.map((o) => ({
          id: o,
          label: ANSWER_LABELS[o],
          bars: [
            {
              id: o,
              label: ANSWER_LABELS[o],
              value: n > 0 && dist ? dist[o] / n : 0,
              color: revealed && o === item.answer ? "var(--correct)" : "var(--series-audience)",
              highlight: revealed && o === item.answer,
            },
          ],
        }))}
      />
      <p className="sr-only" aria-live="polite">
        {formatInt(n)} cavab
      </p>
    </div>
  );
}

function GeneratedPanel({ example }: { example: GeneratedExample }) {
  return (
    <div className="generated">
      <div>
        <p className="chart-title">Təsadüfi hadisə: {setText(example.event)}</p>
        <OmegaTokens a={example.event} label={`Təsadüfi hadisə ${setText(example.event)}`} />
        <p className="classified">
          Növü: <strong>{ANSWER_LABELS[example.eventKind]}</strong>
        </p>
      </div>
      <div>
        <p className="chart-title">
          A = {setText(example.a)}, B = {setText(example.b)}
        </p>
        <OmegaTokens a={example.a} b={example.b} label={`A = ${setText(example.a)}, B = ${setText(example.b)}`} />
        <p className="classified">
          A ∩ B = {setText(example.a.filter((x) => example.b.includes(x)))}: <strong>{ANSWER_LABELS[example.pairKind]}</strong>
        </p>
      </div>
    </div>
  );
}

export function EventTypesProjector({ audience, sim, mode, control, fast }: ProjectorProps<QuizView, EventTypesSummary>) {
  const step = control.step;
  const revealed = control.reveal > step;
  const item = QUIZ[step];
  const showQuiz = mode !== "auto" || audience !== null;
  const showSim = mode !== "audience" && sim?.latest;
  const dist = audience?.distributions?.[step];
  const answers = dist ? optionsFor(item).reduce((s, o) => s + (dist[o] ?? 0), 0) : 0;

  const conclusion: Conclusion = (() => {
    if (showQuiz && answers > 0 && dist) {
      const opts = optionsFor(item);
      const r = rank(
        opts.map((o) => `"${ANSWER_LABELS[o]}"`),
        opts.map((o) => dist[o] ?? 0),
      );
      const topShare = Math.max(...opts.map((o) => dist[o] ?? 0)) / answers;
      const leaders = r.allEqual
        ? "bütün variantlar eyni sayda seçilib"
        : r.top.length > 1
          ? `${joinAz(r.top)} bərabər seçilib (hər biri ${formatPercent(topShare, 0)})`
          : `ən çox seçilən ${r.top[0]} (${formatPercent(topShare, 0)})`;
      if (!revealed)
        return {
          n: answers,
          state: "forming",
          text: `Sual ${step + 1}: ${formatInt(answers)} cavab, ${leaders}. Düzgün cavab "Cavabı göstər" ilə açılacaq.`,
        };
      const right = (dist[item.answer] ?? 0) / answers;
      return {
        n: answers,
        state: "stable",
        text: `Sual ${step + 1}: düzgün cavab "${ANSWER_LABELS[item.answer]}" - auditoriyanın ${formatPercent(right, 0)}-i tapdı. ${right >= 0.7 ? "Anlayış yaxşı mənimsənilib." : "Bu anlayış üzərində bir az daha dayanmağa dəyər."}`,
      };
    }
    if (showSim && sim && sim.generated > 0) {
      const share = (k: number) => formatPercent(k / sim.generated, 0);
      return {
        n: sim.generated,
        state: conclusionState(sim.generated, 1, 50),
        text: `${formatInt(sim.generated)} təsadüfi hadisədən ${share(sim.eventKinds.tesadufi)} təsadüfi, ${share(sim.eventKinds.yeqin)} yəqin, ${share(sim.eventKinds.mumkunsuz)} mümkünsüzdür; cütlərin ${share(sim.pairKinds.birge)} birgədir. Ω-nın alt çoxluqlarının çoxu təsadüfi hadisədir.`,
      };
    }
    return {
      state: "waiting",
      text:
        mode === "auto"
          ? "\"Başlat\" basın: kompüter təsadüfi hadisələr yaradıb növünü təyin edəcək."
          : `Sual ${step + 1}: telefonda hadisənin növünü seçin - cavabların paylanması burada görünəcək.`,
    };
  })();

  const hero =
    showSim && mode === "auto" ? (
      <GeneratedPanel example={sim.latest!} />
    ) : (
      <QuizPanel view={audience} step={step} revealed={revealed} />
    );

  return (
    <Stage
      instruction={mode === "auto" ? "Ω = {1, ..., 6}: kompüter təsadüfi hadisələr yaradır və növünü təyin edir." : "Telefonda hadisənin növünü seçin."}
      hero={hero}
      side={
        <>
          {showQuiz && (
            <div className="key-row">
              <KeyNumber label="cavab" detail={`Sual ${step + 1} / ${QUIZ.length}`}>
                <AnimatedNumber value={answers} format={formatInt} fast={fast} />
              </KeyNumber>
            </div>
          )}
          {showQuiz && revealed && (
            <KeyNumber label="Düzgün cavab" tone="correct" detail={item.explanation}>
              {ANSWER_LABELS[item.answer]}
            </KeyNumber>
          )}
          {showQuiz && !revealed && (
            <>
              <ul className="kind-counts definitions">
                <li><span>Yəqin hadisə</span><span className="math">A = Ω, P = 1</span></li>
                <li><span>Mümkünsüz hadisə</span><span className="math">A = ∅, P = 0</span></li>
                <li><span>Təsadüfi hadisə</span><span className="math">0 &lt; P(A) &lt; 1</span></li>
                <li><span>Birgə</span><span className="math">A ∩ B ≠ ∅</span></li>
                <li><span>Birgə olmayan</span><span className="math">A ∩ B = ∅</span></li>
              </ul>
              <p className="detail-line">Cavablar toplandıqdan sonra "Cavabı göstər" (R) - düzgün cavab və izah açılır.</p>
            </>
          )}
          {showSim && sim && (
            <>
              {mode === "both" && <GeneratedPanel example={sim.latest!} />}
              <div className="key-row">
                <KeyNumber label="yaradılmış hadisə">
                  <AnimatedNumber value={sim.generated} format={formatInt} fast={fast} />
                </KeyNumber>
              </div>
              <ul className="kind-counts">
                {(["yeqin", "mumkunsuz", "tesadufi"] as const).map((k) => (
                  <li key={k}>
                    <span>{ANSWER_LABELS[k]}</span>
                    <span className="num">{formatPercent(sim.generated > 0 ? sim.eventKinds[k] / sim.generated : 0, 0)}</span>
                  </li>
                ))}
                {(["birge", "birge-olmayan"] as const).map((k) => (
                  <li key={k}>
                    <span>{ANSWER_LABELS[k]}</span>
                    <span className="num">{formatPercent(sim.generated > 0 ? sim.pairKinds[k] / sim.generated : 0, 0)}</span>
                  </li>
                ))}
              </ul>
              <p className="detail-line">Qayda: boş çoxluq mümkünsüz, Ω-nın özü yəqin, qalanları təsadüfi hadisədir. A ∩ B ≠ ∅ olduqda hadisələr birgədir.</p>
            </>
          )}
        </>
      }
      takeaway={revealed ? item.explanation : null}
      conclusion={conclusion}
    />
  );
}
