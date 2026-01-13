"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "displayCurrency";

export function useDisplayCurrency(params: {
  baseCurrency: string;
  initialDisplayCurrency?: string | null;
}) {

  console.log(params.initialDisplayCurrency, 'dakdjalkjk')
  const base = (params.baseCurrency || "UAH").toUpperCase();
  const initial = (params.initialDisplayCurrency || 'CZK').toUpperCase();

  const [displayCurrency, setDisplayCurrency] = useState<string>(initial);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && typeof saved === "string") {
      setDisplayCurrency(saved.toUpperCase());
    } else {
      setDisplayCurrency(initial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, displayCurrency.toUpperCase());
  }, [displayCurrency]);

  useEffect(() => {
    // if base changes and display is empty, fallback
    if (!displayCurrency) setDisplayCurrency(initial);
  }, [initial, displayCurrency]);

  return { displayCurrency, setDisplayCurrency };
}
