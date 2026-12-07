"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EXPERIMENTS } from "@/experiments/registry";
import { LAB_FLOW, LAB_GUIDES, LAB_PURPOSE } from "@/experiments/guide";
import { PROJECTORS } from "@/experiments/registry.projector";
import { EXPERIMENT_IDS, type ExperimentControl, type ExperimentId } from "@/experiments/types";
import { SPEEDS, type Speed } from "@/engine-worker/protocol";
import { useEngine } from "@/engine-worker/useEngine";
import { useVersionedPoll } from "@/components/hooks/useVersionedPoll";
import { adminRequest, type AdminAction } from "@/lib/api-client";
import { DEFAULT_CONTROL, type SessionState } from "@/lib/session/types";
import { EngineControls, type EngineAction } from "./EngineControls";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { Header, QrDock } from "./Header";
import { PresenterControls, type PresenterAction } from "./PresenterControls";
import { useShortcuts } from "./useShortcuts";
import { AdminKeyDialog } from "./AdminKeyDialog";

const ADMIN_TOKEN_KEY = "hl:admin-token";

interface ViewResponse {
  version: string;
  control: ExperimentControl;
  view: unknown;
}

// Açar bu kompüterdə yadda saxlanılır (localStorage): təqdimatdan əvvəl bir dəfə yazılır, yeni tabda yenidən soruşulmur.
function readToken(): string | null {
  try {
    return localStorage.getItem(ADMIN_TOKEN_KEY);
  } catch {
    return null;
  }
}

function saveToken(token: string | null) {
  try {
    if (token) localStorage.setItem(ADMIN_TOKEN_KEY, token);
    else localStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch {
    /* yaddaş əlçatan deyil - açar hər dəfə soruşulacaq */
  }
}

const WRONG_KEY = "Açar yanlışdır, yenidən yazın.";

export function ProjectorApp({ code, admin, demo, initialExp = null }: { code: string; admin: boolean; demo: boolean; initialExp?: ExperimentId | null }) {
  const presenter = admin || demo;
  const [joinUrl, setJoinUrl] = useState("");
  const [qrLarge, setQrLarge] = useState(false);
  const [rehearsalSeed, setRehearsalSeed] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [explainOpen, setExplainOpen] = useState(false);
  // Admin açarı pəncərəsi: window.prompt açarı açıq göstərirdi, bu isə •••• kimi gizlədir.
  const [keyDialog, setKeyDialog] = useState<{ error: string | null } | null>(null);
  const keyResolver = useRef<((token: string | null) => void) | null>(null);
  const askToken = useCallback(
    (error: string | null) =>
      new Promise<string | null>((resolve) => {
        keyResolver.current?.(null);
        keyResolver.current = resolve;
        setKeyDialog({ error });
      }),
    [],
  );
  const closeKeyDialog = (token: string | null) => {
    setKeyDialog(null);
    const resolve = keyResolver.current;
    keyResolver.current = null;
    resolve?.(token);
  };

  // Admin səhifəsi açılan kimi (proyektora çıxarmazdan əvvəl) açarı soruşuruq.
  useEffect(() => {
    if (!admin || demo || readToken()) return;
    void askToken(null).then((token) => token && saveToken(token));
  }, [admin, demo, askToken]);

  // Demo rejimi: vəziyyət yalnız bu brauzerdədir, şəbəkə istifadə olunmur.
  const [demoActive, setDemoActive] = useState<ExperimentId | null>(initialExp ?? "dice");
  const [demoControls, setDemoControls] = useState<Record<ExperimentId, ExperimentControl>>(
    () => Object.fromEntries(EXPERIMENT_IDS.map((id) => [id, { ...DEFAULT_CONTROL, mode: "auto" }])) as Record<ExperimentId, ExperimentControl>,
  );

  const [participants, setParticipants] = useState<number | null>(null);
  const statePoll = useVersionedPoll<SessionState>(demo ? null : `/api/sessions/${code}/state`, 2000, (body) => {
    if (typeof body.participants === "number") setParticipants(body.participants);
  });
  const state = statePoll.data;
  useEffect(() => {
    if (state) setParticipants(state.participants);
  }, [state]);

  const active = demo ? demoActive : (state?.active ?? null);
  const control = active ? (demo ? demoControls[active] : (state?.controls[active] ?? DEFAULT_CONTROL)) : null;
  const mode = control?.mode ?? null;
  const def = active ? EXPERIMENTS[active] : null;
  const client = active ? PROJECTORS[active] : null;

  const wantsAudience = !demo && active !== null && (mode !== "auto" || def?.phoneDuringAuto === "participate");
  const viewPoll = useVersionedPoll<ViewResponse>(wantsAudience ? `/api/sessions/${code}/experiments/${active}/view` : null, 2000);
  const audienceView = viewPoll.data?.view ?? null;

  const engineOn = active !== null && mode !== "audience";

  // Laboratoriyalar arası keçid: sürətli ←/→ basışları son hədəfdən davam edir və sorğular serverə ardıcıl gedir.
  const navTarget = useRef<ExperimentId | null | undefined>(undefined);
  const navSeq = useRef(0);
  const navQueue = useRef<Promise<unknown>>(Promise.resolve());

  // Eksperiment dəyişəndə izah paneli bir neçə saniyəlik özü açılır (auditoriya konteksti görsün).
  useEffect(() => {
    // Yalnız demo/məşqdə avtomatik: canlı çıxışda nəticələri və idarəni örtməsin (I düyməsi ilə açılır).
    // Dar/portret düzəndə panel altdan açılıb idarə düymələrini örtür, ona görə orada avtomatik açılmır.
    if (!active || !demo || window.matchMedia("(max-width: 900px), (orientation: portrait) and (max-width: 1200px)").matches) return;
    setExplainOpen(true);
    const t = window.setTimeout(() => setExplainOpen(false), 9000);
    return () => window.clearTimeout(t);
  }, [active, demo]);
  const engine = useEngine(active, engineOn, rehearsalSeed);
  const snapshot = engineOn ? engine.snapshot : null;

  useEffect(() => {
    setJoinUrl(`${window.location.origin}/j/${code}`);
  }, [code]);

  // Bütün proyektor komponentləri statik idxal olunub; worker hazır olduqda hər şey yüklənib - oflayn işləyir.
  useEffect(() => {
    if (engine.ready) window.__hlPrefetched = true;
  }, [engine.ready]);

  // "Hər ikisi" (və iştirak mümkün olan avtonom) rejimdə yeni auditoriya müşahidələri mühərrikə ötürülür.
  const forwarded = useRef<{ exp: ExperimentId | null; runId: number; view: unknown }>({ exp: null, runId: -1, view: null });
  useEffect(() => {
    if (!active || !client?.forwardAudience || !snapshot || audienceView === null || mode === "audience") return;
    const last = forwarded.current;
    const sameRun = last.exp === active && last.runId === snapshot.runId;
    const outcomes = client.forwardAudience(sameRun ? last.view : null, audienceView);
    forwarded.current = { exp: active, runId: snapshot.runId, view: audienceView };
    if (outcomes.length > 0) engine.send({ type: "audience", exp: active, outcomes });
  }, [active, audienceView, snapshot, client, mode, engine]);

  const runAdmin = useCallback(
    async (action: AdminAction) => {
      let token = readToken() ?? (await askToken(null));
      let result = token ? await adminRequest<SessionState>(code, token, action) : null;
      // Yanlış açar: yaddaşdan silinir, pəncərə xəta ilə yenidən açılır və eyni əməliyyat təkrarlanır.
      for (let attempt = 0; token && result && !result.ok && result.status === 401 && attempt < 3; attempt += 1) {
        saveToken(null);
        token = await askToken(WRONG_KEY);
        result = token ? await adminRequest<SessionState>(code, token, action) : null;
      }
      if (!token || !result) return;
      if (!result.ok) {
        setMessage(result.message);
        return;
      }
      saveToken(token);
      setMessage("");
      statePoll.apply(result.data);
      void viewPoll.refresh();
    },
    [code, statePoll, viewPoll, askToken],
  );

  const patchDemo = useCallback((exp: ExperimentId, patch: Partial<ExperimentControl>) => {
    setDemoControls((all) => ({ ...all, [exp]: { ...all[exp], ...patch } }));
  }, []);

  const onPresenter = useCallback(
    (action: PresenterAction) => {
      if (action.kind === "select" || action.kind === "stepLab") {
        if (demo) {
          setDemoActive((cur) => (action.kind === "select" ? action.exp : neighbour(cur, action.dir)));
          return;
        }
        const from = navTarget.current !== undefined ? navTarget.current : active;
        const target = action.kind === "select" ? action.exp : neighbour(from, action.dir);
        if (target === from) return;
        const seq = ++navSeq.current;
        navTarget.current = target;
        navQueue.current = navQueue.current
          .then(() => runAdmin({ action: "setActive", exp: target }))
          .finally(() => {
            if (navSeq.current === seq) navTarget.current = undefined;
          });
        return;
      }
      if (action.kind === "resetAll") {
        if (!demo && window.confirm("Bütün laboratoriyaların cavabları silinsin? (məşqdən sonra, çıxışdan əvvəl)")) void runAdmin({ action: "resetAll" });
        return;
      }
      if (!active || !control) return;
      const steps = EXPERIMENTS[active].steps ?? 1;
      if (demo) {
        if (action.kind === "reveal") patchDemo(active, { reveal: Math.max(control.reveal, control.step + 1) });
        if (action.kind === "hide") patchDemo(active, { reveal: 0 });
        if (action.kind === "next") patchDemo(active, { step: Math.min(steps - 1, control.step + 1) });
        if (action.kind === "prev") patchDemo(active, { step: Math.max(0, control.step - 1) });
        return;
      }
      switch (action.kind) {
        case "mode":
          return void runAdmin({ action: "setMode", exp: active, mode: action.mode });
        case "toggleOpen":
          return void runAdmin({ action: control.status === "closed" ? "open" : "close", exp: active });
        case "reset": {
          // Rejimə görə: auditoriya cavabları (server), simulyasiya (brauzerdəki mühərrik) və ya hər ikisi.
          const resetSim = () => {
            engine.send({ type: "pause" });
            engine.send({ type: "newTruth", seed: rehearsalSeed });
          };
          if (mode === "auto") return resetSim();
          const question =
            mode === "both"
              ? `"${EXPERIMENTS[active].title}": auditoriyanın cavabları və simulyasiya sıfırlansın?`
              : `"${EXPERIMENTS[active].title}" üzrə bütün cavablar silinsin?`;
          if (!window.confirm(question)) return;
          if (mode === "both") resetSim();
          void runAdmin({ action: "reset", exp: active });
          return;
        }
        default:
          return void runAdmin({ action: action.kind, exp: active });
      }
    },
    [active, control, demo, patchDemo, runAdmin, mode, engine, rehearsalSeed],
  );

  const onEngine = useCallback(
    (action: EngineAction) => {
      switch (action.kind) {
        case "toggleRun":
          return engine.send({ type: snapshot?.running ? "pause" : "start" });
        case "step":
          return engine.send({ type: "step", trials: 1 });
        case "speed":
          return engine.send({ type: "speed", tps: action.tps });
        case "newTruth":
          return engine.send({ type: "newTruth", seed: rehearsalSeed });
        case "reveal":
          return engine.send({ type: "reveal" });
        case "rehearsal":
          // Məşq: toxumlu generator, toxum ekranda göstərilir. Real çıxışda söndürülməlidir.
          return setRehearsalSeed(action.on ? 1000 + Math.floor(Math.random() * 9000) : null);
      }
    },
    [engine, snapshot, rehearsalSeed],
  );

  const tps = snapshot?.tps ?? 10;
  const changeSpeed = (delta: 1 | -1) => {
    const index = SPEEDS.indexOf(tps as Speed);
    const next = SPEEDS[Math.min(SPEEDS.length - 1, Math.max(0, index + delta))];
    engine.send({ type: "speed", tps: next });
  };

  useShortcuts(presenter, {
    ArrowRight: () => onPresenter({ kind: "stepLab", dir: 1 }),
    ArrowLeft: () => onPresenter({ kind: "stepLab", dir: -1 }),
    r: () => def?.hasReveal && onPresenter({ kind: control && control.reveal > control.step ? "hide" : "reveal" }),
    c: () => onPresenter({ kind: "toggleOpen" }),
    q: () => setQrLarge((v) => !v),
    i: () => setExplainOpen((v) => !v),
    Escape: () => setExplainOpen(false),
    " ": () => engineOn && onEngine({ kind: "toggleRun" }),
    s: () => engineOn && onEngine({ kind: "step" }),
    "+": () => engineOn && changeSpeed(1),
    "=": () => engineOn && changeSpeed(1),
    "-": () => engineOn && changeSpeed(-1),
    n: () => engineOn && onEngine({ kind: "newTruth" }),
    h: () => engineOn && client?.hasHiddenTruth && onEngine({ kind: "reveal" }),
  });

  const Projector = client?.Projector ?? null;
  const fast = tps >= 100 && Boolean(snapshot?.running);
  const setParam = useCallback((key: string, value: number) => engine.send({ type: "param", key, value }), [engine]);

  const showQrDock = !demo && (qrLarge || active === null);
  const hero = useMemo(() => {
    if (!active || !control || !Projector || !mode) {
      return (
        <div className={`lobby ${!demo ? "with-qr" : ""}`}>
          <h2>Ehtimal laboratoriyası</h2>
          <p className="lobby-lead">{LAB_PURPOSE}</p>
          <ol className="flow compact">
            {LAB_FLOW.map((step, i) => (
              <li key={step.title}>
                <span className="flow-num">{i + 1}</span>
                <strong>{step.title}</strong>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      );
    }
    return (
      <Projector
        audience={mode === "auto" ? null : audienceView}
        sim={snapshot?.summary ?? null}
        snapshot={snapshot}
        mode={demo ? "auto" : mode}
        control={control}
        fast={fast}
        presenter={presenter}
        setParam={setParam}
      />
    );
  }, [active, control, Projector, mode, audienceView, snapshot, demo, fast, presenter, setParam]);

  return (
    <div className={`projector ${fast ? "fast" : ""}`}>
      <Header
        joinUrl={joinUrl}
        participants={participants}
        title={def?.title ?? null}
        mode={demo ? (active ? "auto" : null) : mode}
        demo={demo}
        rehearsalSeed={engineOn ? rehearsalSeed : null}
        qrLarge={qrLarge}
        onToggleQr={() => setQrLarge((v) => !v)}
        explainOpen={explainOpen}
        onToggleExplain={active ? () => setExplainOpen((v) => !v) : null}
        offline={!demo && (statePoll.failed || viewPoll.failed)}
      />
      <main className={`proj-main ${active === null && !demo ? "lobby-layout" : ""}`}>
        {active === null && !demo && <QrDock joinUrl={joinUrl} inline />}
        <ErrorBoundary resetKey={active ?? "lobby"}>{hero}</ErrorBoundary>
        {explainOpen && active && !showQrDock && <ExplainPanel exp={active} onClose={() => setExplainOpen(false)} />}
        {showQrDock && active !== null && <QrDock joinUrl={joinUrl} onClose={() => setQrLarge(false)} />}
        {engine.failure && <p className="notice">{engine.failure}</p>}
      </main>
      <footer className="proj-footer">
        <p className="slide-ref">{def?.slideRef ?? "Hadisələrdə əsas anlayışlar"}</p>
        {message && <p className="notice">{message}</p>}
        {presenter && (
          <div className="control-dock">
            {engineOn && <EngineControls snapshot={snapshot} hasTruth={Boolean(client?.hasHiddenTruth)} rehearsalSeed={rehearsalSeed} onAction={onEngine} />}
            <PresenterControls active={active} control={control} demo={demo} onAction={onPresenter} />
          </div>
        )}
      </footer>
      {keyDialog && <AdminKeyDialog error={keyDialog.error} onSubmit={(t) => closeKeyDialog(t)} onCancel={() => closeKeyDialog(null)} />}
    </div>
  );
}

/** Sıradakı qonşu laboratoriya: gözləmə ekranından → birinci, birincidən ← gözləmə ekranı. */
function neighbour(from: ExperimentId | null, dir: 1 | -1): ExperimentId | null {
  const i = from ? EXPERIMENT_IDS.indexOf(from) : -1;
  const next = i + dir;
  if (next < 0) return null;
  return EXPERIMENT_IDS[Math.min(EXPERIMENT_IDS.length - 1, next)];
}

/** Aktiv laboratoriyanın qısa izahı: məqsəd və nəyə baxmaq lazımdır ("I" düyməsi). */
function ExplainPanel({ exp, onClose }: { exp: ExperimentId; onClose: () => void }) {
  const g = LAB_GUIDES[exp];
  return (
    <aside className="explain-panel" aria-label="Laboratoriyanın izahı">
      <div className="explain-head">
        <p className="eyebrow">Slayd {g.slide} · {g.concept}</p>
        <button type="button" className="ctl" onClick={onClose} aria-keyshortcuts="I">
          Bağla
        </button>
      </div>
      <p className="explain-goal">{g.goal}</p>
      <div className="explain-cols">
        <div>
          <p className="explain-label">Auditoriya nə edir</p>
          <ol>
            {g.audienceSteps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </div>
        <div>
          <p className="explain-label">Ekranda nəyə baxın</p>
          <ul>
            {g.watchFor.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      </div>
      <p className="explain-label">Sınaq necə aparılır</p>
      <p className="trial-text">{g.trial}</p>
      <p className="trial-text">
        <strong>Avtonom: </strong>
        {g.autoTrial}
      </p>
      <p className="explain-label">Necə hesablayırıq</p>
      <ul className="method">
        {g.formulas.map((f) => (
          <li key={f.formula}>
            <span className="formula math">{f.formula}</span>
            <span className="meaning">{f.meaning}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
