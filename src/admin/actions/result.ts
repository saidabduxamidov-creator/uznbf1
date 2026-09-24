import type { FieldErrors } from "../fields";

export type ActionResult<T = unknown> =
  | ({ ok: true } & T)
  | { ok: false; error: string; fieldErrors?: FieldErrors };
