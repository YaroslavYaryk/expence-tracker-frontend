"use client";

import Link from "next/link";
import {usePathname} from "next/navigation";

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href);
}

function BudgetIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="7" height="7"/>
      <rect x="14" y="3" width="7" height="7"/>
      <rect x="14" y="14" width="7" height="7"/>
      <rect x="3" y="14" width="7" height="7"/>
    </svg>
  );
}

function Item({
                href,
                label,
                active,
              }: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      style={{
        width: 64,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
        textDecoration: "none",
        color: active ? "var(--accent-primary)" : "var(--text-muted)",
        fontWeight: 800,
        fontSize: 11,
        padding: "8px 6px",
        borderRadius: 14,
      }}
    >
      <span style={{color: "inherit", fontSize: 24}}>
        {label === "Budgets" && <BudgetIcon/>}
        {label === "Dashboard" && "⌂"}
        {label === "Transactions" && "≡"}
        {label === "Categories" ? "▤" : ""}
      </span>
      <span>{label}</span>
    </Link>
  );
}

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      style={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        height: 74,
        background: "rgba(17,24,39,0.92)", // var(--bg-surface) but slightly translucent
        borderTop: "1px solid var(--border-default)",
        backdropFilter: "blur(10px)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "10px 14px",
        zIndex: 10,
      }}
    >
      <Item href="/" label="Dashboard" active={isActive(pathname, "/")}/>
      <Item href="/transactions" label="Transactions" active={isActive(pathname, "/transactions")}/>

      {/* Center Add button */}
      <Link
        href="/transactions/new"
        style={{
          width: 54,
          height: 54,
          borderRadius: 999,
          background: "var(--accent-primary)",
          color: "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 26,
          fontWeight: 900,
          textDecoration: "none",
          boxShadow: "0 10px 24px rgba(0,0,0,0.35)",
          transform: "translateY(-18px)",
          border: "1px solid rgba(0,0,0,0.2)",
        }}
        aria-label="Add transaction"
      >
        +
      </Link>

      <Item href="/budgets" label="Budgets" active={isActive(pathname, "/budgets")}/>
      <Item href="/categories" label="Categories" active={isActive(pathname, "/categories")}/>
    </nav>
  );
}
