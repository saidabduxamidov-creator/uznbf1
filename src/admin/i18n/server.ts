import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { ADMIN_LANG_COOKIE, createT, isAdminLang, type AdminLang } from "./core";

/** Admin interface language of the current request (cookie, default Uzbek). */
export const getAdminLang = cache(async (): Promise<AdminLang> => {
  const v = (await cookies()).get(ADMIN_LANG_COOKIE)?.value;
  return isAdminLang(v) ? v : "uz";
});

/** Translator for server components and server actions. */
export const getT = cache(async () => createT(await getAdminLang()));
