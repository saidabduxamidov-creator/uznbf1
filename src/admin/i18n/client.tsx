"use client";

import { createContext, useContext, useMemo } from "react";
import { createT, type AdminLang, type T } from "./core";

const LangContext = createContext<AdminLang>("uz");

export function AdminI18nProvider({ lang, children }: { lang: AdminLang; children: React.ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export const useAdminLang = () => useContext(LangContext);

/** Translator for client components. */
export function useT(): T {
  const lang = useContext(LangContext);
  return useMemo(() => createT(lang), [lang]);
}
