"use client";

import { useState, type FormEvent } from "react";

/**
 * Admin açarı üçün öz pəncərəmiz (window.prompt əvəzinə): açar parol sahəsində •••• kimi görünür,
 * proyektorda auditoriya onu oxuya bilmir.
 */
export function AdminKeyDialog({ error, onSubmit, onCancel }: { error: string | null; onSubmit: (token: string) => void; onCancel: () => void }) {
  const [value, setValue] = useState("");
  const [show, setShow] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const token = value.trim();
    if (token) onSubmit(token);
  };

  return (
    <div className="admin-key-backdrop" role="presentation" onKeyDown={(e) => e.key === "Escape" && onCancel()}>
      <form className="admin-key-dialog" role="dialog" aria-modal="true" aria-labelledby="admin-key-title" onSubmit={submit}>
        <h2 id="admin-key-title">Admin açarı</h2>
        <p className="admin-key-hint">Açar gizli yazılır və bu kompüterdə yadda saxlanılır - növbəti dəfə soruşulmayacaq.</p>
        <input
          className="admin-key-input"
          type={show ? "text" : "password"}
          inputMode="numeric"
          autoComplete="off"
          autoFocus
          aria-label="Admin açarı"
          aria-invalid={error ? true : undefined}
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        {error && (
          <p className="admin-key-error" role="alert">
            {error}
          </p>
        )}
        <label className="admin-key-show">
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
          Göstər
        </label>
        <div className="admin-key-actions">
          <button type="button" className="ctl" onClick={onCancel}>
            Ləğv et
          </button>
          <button type="submit" className="ctl ctl-primary" disabled={!value.trim()}>
            Daxil ol
          </button>
        </div>
      </form>
    </div>
  );
}
