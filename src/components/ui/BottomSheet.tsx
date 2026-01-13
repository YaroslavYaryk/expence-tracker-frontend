"use client";

import { useEffect } from "react";

export function BottomSheet(props: {
  open: boolean;
  title?: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!props.open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") props.onClose();
    };

    document.addEventListener("keydown", onKeyDown);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [props.open, props.onClose]);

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
        alignItems: "flex-end",
        justifyContent: "center",
        padding: 10,
      }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) props.onClose();
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 520,
          background: "var(--bg-surface)",
          border: "1px solid var(--border-default)",
          borderRadius: 20,
          boxShadow: "0 18px 50px rgba(0,0,0,0.55)",
          overflow: "hidden",
          transform: "translateY(0)",
        }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: "10px 14px",
            borderBottom: "1px solid var(--border-default)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {props.title ? (
              <div style={{ fontWeight: 900, color: "var(--text-primary)" }}>{props.title}</div>
            ) : (
              <div style={{ fontWeight: 900, color: "var(--text-primary)" }}> </div>
            )}
            <div
              style={{
                width: 42,
                height: 4,
                borderRadius: 999,
                background: "var(--border-default)",
                marginTop: 6,
              }}
            />
          </div>

          <button
            type="button"
            onClick={props.onClose}
            style={{
              borderRadius: 12,
              padding: "8px 10px",
              background: "transparent",
              border: "1px solid var(--border-default)",
              color: "var(--text-secondary)",
              fontWeight: 900,
            }}
          >
            Close
          </button>
        </div>

        <div style={{ padding: 14 }}>{props.children}</div>
      </div>
    </div>
  );
}
