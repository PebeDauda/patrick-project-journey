"use client";
import { useEffect, useState } from "react";
import type { Locale } from "./types";

/** Sproget huskes, når man går mellem forsiden og Hjemmesider. */
export function useLocale() {
  const [locale, setLocale] = useState<Locale>("da");
  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem("pos-locale"); } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- det gemte valg findes først i browseren
    if (saved === "en") setLocale("en");
  }, []);
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  // Chrome kan vise fokusboksen efter et klik, hvis tastaturet lige har været brugt, fx til et skærmbillede.
  useEffect(() => {
    const root = document.documentElement, pointer = () => { root.dataset.pointer = ""; }, key = (event: KeyboardEvent) => { if (event.key === "Tab") delete root.dataset.pointer; };
    addEventListener("pointerdown", pointer, true); addEventListener("keydown", key, true);
    return () => { removeEventListener("pointerdown", pointer, true); removeEventListener("keydown", key, true); };
  }, []);
  const choose = (next: Locale) => { setLocale(next); try { localStorage.setItem("pos-locale", next); } catch {} };
  return [locale, choose] as const;
}
