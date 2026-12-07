"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface Versioned {
  version: number | string;
}

type Unchanged = { unchanged: true; version: number | string } & Record<string, unknown>;

/**
 * Versiyalı sorğu (polling): ?v= ilə son versiya göndərilir; server "dəyişməyib" desə,
 * state yenilənmir və heç nə yenidən çəkilmir. Gizli tabda dayanır, AbortController ilə ləğv olunur.
 */
export function useVersionedPoll<T extends Versioned>(
  url: string | null,
  intervalMs: number,
  onUnchanged?: (body: Unchanged) => void,
) {
  // Məlumat hansı URL-ə aiddirsə, onunla birlikdə saxlanır: URL dəyişən kimi (məs. başqa eksperimentə
  // keçid) köhnə cavab heç bir renderdə yeni komponentə ötürülmür.
  const [entry, setEntry] = useState<{ url: string; body: T } | null>(null);
  const data = entry && entry.url === url ? entry.body : null;
  const setData = useCallback((body: T | null) => setEntry(body === null || url === null ? null : { url, body }), [url]);
  const [failed, setFailed] = useState(false);
  const version = useRef<string | null>(null);
  const controller = useRef<AbortController | null>(null);
  const unchangedRef = useRef(onUnchanged);
  unchangedRef.current = onUnchanged;

  const poll = useCallback(async () => {
    if (!url) return;
    controller.current?.abort();
    const c = new AbortController();
    controller.current = c;
    try {
      const sep = url.includes("?") ? "&" : "?";
      const response = await fetch(version.current === null ? url : `${url}${sep}v=${encodeURIComponent(version.current)}`, {
        cache: "no-store",
        signal: c.signal,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const body = (await response.json()) as T | Unchanged;
      // Bu sorğu artıq köhnəlibsə (admin cavabı tətbiq olunub və ya yeni sorğu başlayıb), nəticəni atırıq.
      if (c.signal.aborted || controller.current !== c) return;
      setFailed(false);
      if ("unchanged" in body && body.unchanged) {
        unchangedRef.current?.(body);
        return;
      }
      version.current = String(body.version);
      setData(body as T);
    } catch (e) {
      if ((e as Error).name !== "AbortError") setFailed(true);
    }
  }, [url, setData]);

  /** Admin əməliyyatından dərhal sonra cavabı birbaşa tətbiq etmək üçün (gedən köhnə sorğu ləğv olunur). */
  const apply = useCallback(
    (next: T) => {
      controller.current?.abort();
      controller.current = null;
      version.current = String(next.version);
      setData(next);
    },
    [setData],
  );

  useEffect(() => {
    version.current = null;
    setData(null);
    if (!url) return;
    void poll();
    let timer: ReturnType<typeof setInterval> | null = setInterval(() => void poll(), intervalMs);
    const onVisibility = () => {
      if (document.hidden) {
        if (timer) clearInterval(timer);
        timer = null;
        controller.current?.abort();
      } else if (!timer) {
        void poll();
        timer = setInterval(() => void poll(), intervalMs);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      if (timer) clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      controller.current?.abort();
    };
  }, [url, intervalMs, poll]);

  return { data, failed, refresh: poll, apply };
}
