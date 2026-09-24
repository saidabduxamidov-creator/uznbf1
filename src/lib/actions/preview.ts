"use server";

import { draftMode } from "next/headers";
import { redirect } from "next/navigation";

/** Leaves draft preview and reloads the current public page. */
export async function exitPreview(pathname: string) {
  (await draftMode()).disable();
  redirect(/^\/(uz|ru|en)(\/[\w/-]*)?$/.test(pathname) ? pathname : "/");
}
