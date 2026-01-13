import { BottomNav } from "@/components/layout/BottomNav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: "100dvh", background: "var(--bg-app)", paddingBottom: 80 }}>
      {children}
      <BottomNav />
    </div>
  );
}
