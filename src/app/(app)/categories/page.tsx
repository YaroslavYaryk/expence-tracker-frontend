"use client";

import { useMemo, useState } from "react";
import type { CategoryType, CategoryDto } from "@/features/categories/categories.types";
import { useCategories } from "@/features/categories/useCategories";
import { useCreateCategory } from "@/features/categories/useCreateCategory";
import { useToggleCategoryArchive } from "@/features/categories/useToggleCategoryArchive";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

function SectionCard(props: { title: string; children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <section
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-default)",
        borderRadius: "var(--radius-lg)",
        padding: 16,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
        <div style={{ fontSize: 14, fontWeight: 900, color: "var(--text-primary)" }}>{props.title}</div>
        {props.right}
      </div>
      <div style={{ marginTop: 12 }}>{props.children}</div>
    </section>
  );
}

function CategoryRow(props: {
  c: CategoryDto;
  onToggleArchive: () => void;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: 12,
        alignItems: "center",
        padding: "10px 12px",
        borderRadius: 14,
        background: "var(--bg-surface-2)",
        border: "1px solid var(--border-default)",
        opacity: props.c.isArchived ? 0.65 : 1,
      }}
    >
      <div style={{ display: "flex", gap: 10, alignItems: "center", minWidth: 0 }}>
        <div style={{ fontSize: 18, flexShrink: 0 }}>{props.c.icon || "•"}</div>

        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontWeight: 900,
              color: "var(--text-primary)",
              fontSize: 13,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              maxWidth: "100%",
            }}
            title={props.c.name}
          >
            {props.c.name}
          </div>

          <div style={{ color: "var(--text-muted)", fontSize: 12, marginTop: 2 }}>
            {props.c.isDefault ? "Default" : "Custom"} · {props.c.isArchived ? "Archived" : "Active"}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={props.onToggleArchive}
        style={{
          padding: "8px 10px",
          borderRadius: 12,
          background: "transparent",
          border: "1px solid var(--border-default)",
          color: "var(--text-secondary)",
          fontWeight: 900,
          flexShrink: 0,
        }}
      >
        {props.c.isArchived ? "Unarchive" : "Archive"}
      </button>
    </div>
  );
}

export default function CategoriesPage() {
  const [tab, setTab] = useState<CategoryType>("expense");
  const [includeArchived, setIncludeArchived] = useState(true);

  const q = useCategories(tab, includeArchived);

  const create = useCreateCategory(tab);
  const toggleArchive = useToggleCategoryArchive(tab);

  // create sheet state
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newIcon, setNewIcon] = useState("");

  // confirm archive state (optional)
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingToggle, setPendingToggle] = useState<{ id: string; nextArchived: boolean } | null>(null);

  const items = q.data?.items ?? [];

  const sorted = useMemo(() => {
    // active first, then archived; then position/name
    const copy = [...items];
    copy.sort((a, b) => {
      if (a.isArchived !== b.isArchived) return a.isArchived ? 1 : -1;
      if (a.position !== b.position) return a.position - b.position;
      return a.name.localeCompare(b.name);
    });
    return copy;
  }, [items]);

  return (
    <main style={{ padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <h2 style={{ margin: 0, fontSize: 20, color: "var(--text-primary)" }}>Categories</h2>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          style={{
            height: 44,
            padding: "0 14px",
            borderRadius: 14,
            border: "1px solid rgba(0,0,0,0.2)",
            background: "var(--accent-primary)",
            color: "#02130f",
            fontWeight: 900,
          }}
        >
          + Add
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
        {(["expense", "income"] as CategoryType[]).map((t) => {
          const active = tab === t;
          return (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              style={{
                flex: 1,
                height: 44,
                borderRadius: 14,
                border: active ? "2px solid var(--accent-primary)" : "1px solid var(--border-default)",
                background: active ? "var(--accent-primary-soft)" : "var(--bg-surface)",
                color: "var(--text-primary)",
                fontWeight: 900,
                textTransform: "capitalize",
              }}
            >
              {t}
            </button>
          );
        })}
      </div>

      <SectionCard
        title={tab === "expense" ? "Expense categories" : "Income categories"}
        right={
          <label style={{ display: "flex", gap: 8, alignItems: "center", color: "var(--text-secondary)", fontSize: 12 }}>
            <input
              type="checkbox"
              checked={includeArchived}
              onChange={(e) => setIncludeArchived(e.target.checked)}
            />
            show archived
          </label>
        }
      >
        {q.isLoading && <div style={{ color: "var(--text-secondary)" }}>Loading…</div>}

        {q.isError && (
          <pre style={{ background: "#2a0f0f", border: "1px solid #7f1d1d", padding: 12, borderRadius: 12 }}>
            {String((q.error as any)?.bodyText || (q.error as any)?.message || q.error)}
          </pre>
        )}

        {!q.isLoading && !q.isError && sorted.length === 0 && (
          <div style={{ color: "var(--text-secondary)" }}>
            No categories yet. Add your first category.
          </div>
        )}

        {!q.isLoading && !q.isError && sorted.length > 0 && (
          <div style={{ display: "grid", gap: 10 }}>
            {sorted.map((c) => (
              <CategoryRow
                key={c.id}
                c={c}
                onToggleArchive={() => {
                  // optional confirm only when archiving
                  const nextArchived = !c.isArchived;
                  setPendingToggle({ id: c.id, nextArchived });

                  if (nextArchived) setConfirmOpen(true);
                  else {
                    // unarchive without confirm
                    toggleArchive.mutate({ id: c.id, isArchived: false });
                  }
                }}
              />
            ))}
          </div>
        )}
      </SectionCard>

      {/* Create category sheet */}
      <BottomSheet
        open={createOpen}
        title={`Add ${tab} category`}
        onClose={() => setCreateOpen(false)}
      >
        <div style={{ display: "grid", gap: 10 }}>
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Category name"
            style={{
              width: "100%",
              background: "var(--bg-elevated)",
              border: "1px solid var(--input-border)",
              borderRadius: "var(--radius-md)",
              padding: "10px 12px",
              fontWeight: 800,
            }}
          />

          <input
            value={newIcon}
            onChange={(e) => setNewIcon(e.target.value)}
            placeholder="Icon (optional, e.g. 🍔)"
            style={{
              width: "100%",
              background: "var(--bg-elevated)",
              border: "1px solid var(--input-border)",
              borderRadius: "var(--radius-md)",
              padding: "10px 12px",
              fontWeight: 800,
            }}
          />

          <button
            type="button"
            disabled={!newName.trim() || create.isPending}
            onClick={async () => {
              try {
                await create.mutateAsync({
                  name: newName.trim(),
                  icon: newIcon.trim() || null,
                  color: null,
                  position: 100,
                });

                setNewName("");
                setNewIcon("");
                setCreateOpen(false);
              } catch (e: any) {
                alert(e?.bodyText || e?.message || String(e));
              }
            }}
            style={{
              height: 48,
              borderRadius: 14,
              border: "1px solid var(--border-default)",
              fontWeight: 900,
              fontSize: 16,
              background: newName.trim() ? "var(--accent-primary)" : "var(--bg-surface-2)",
              color: newName.trim() ? "#02130f" : "var(--text-muted)",
            }}
          >
            {create.isPending ? "Creating…" : "Create"}
          </button>

          <div style={{ color: "var(--text-muted)", fontSize: 12 }}>
            Tip: keep names short so they fit on small screens.
          </div>
        </div>
      </BottomSheet>

      {/* Confirm archive */}
      <ConfirmModal
        open={confirmOpen}
        title="Archive category?"
        description="Archived categories can’t be selected for new transactions."
        confirmText="Archive"
        cancelText="Cancel"
        onCancel={() => {
          setConfirmOpen(false);
          setPendingToggle(null);
        }}
        onConfirm={async () => {
          if (!pendingToggle) return;
          try {
            await toggleArchive.mutateAsync({
              id: pendingToggle.id,
              isArchived: pendingToggle.nextArchived,
            });
          } finally {
            setConfirmOpen(false);
            setPendingToggle(null);
          }
        }}
      />
    </main>
  );
}
