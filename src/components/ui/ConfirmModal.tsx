"use client";

import { useEffect } from "react";

export function ConfirmModal(props: {
  open: boolean;
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}) {
  useEffect(() => {
    if (!props.open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") props.onCancel();
    };

    document.addEventListener("keydown", onKeyDown);

    // lock scroll
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [props.open, props.onCancel]);

  if (!props.open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "rgba(0,0,0,0.55)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
      onMouseDown={(e) => {
        // close on backdrop click
        if (e.target === e.currentTarget) props.onCancel();
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 420,
          background: "var(--bg-surface)",
          border: "1px solid var(--border-default)",
          borderRadius: "var(--radius-lg)",
          padding: 16,
          boxShadow: "0 18px 50px rgba(0,0,0,0.5)",
        }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div style={{ fontWeight: 900, color: "var(--text-primary)", fontSize: 16 }}>
          {props.title}
        </div>

        {props.description ? (
          <div style={{ marginTop: 8, color: "var(--text-secondary)", fontSize: 13, lineHeight: 1.4 }}>
            {props.description}
          </div>
        ) : null}

        <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
          <button
            type="button"
            onClick={props.onCancel}
            style={{
              flex: 1,
              height: 44,
              borderRadius: 14,
              border: "1px solid var(--border-default)",
              background: "var(--bg-surface-2)",
              color: "var(--text-primary)",
              fontWeight: 900,
            }}
          >
            {props.cancelText || "Cancel"}
          </button>

          <button
            type="button"
            onClick={props.onConfirm}
            style={{
              flex: 1,
              height: 44,
              borderRadius: 14,
              border: "1px solid rgba(0,0,0,0.2)",
              background: props.destructive ? "var(--accent-danger)" : "var(--accent-primary)",
              color: props.destructive ? "#0b0f14" : "#02130f",
              fontWeight: 900,
            }}
          >
            {props.confirmText || "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}
