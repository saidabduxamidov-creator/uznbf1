"use client";

import { useState } from "react";
import { uploadFile, type UploadResult } from "../actions/upload";
import { useT } from "../i18n/client";

/** Downscales large photos in the browser so uploads stay small and fast. */
export async function prepareImage(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file);
    const max = 2400;
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 3_000_000) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.9));
    return blob ? new File([blob], file.name.replace(/\.\w+$/, ".webp"), { type: "image/webp" }) : file;
  } catch {
    return file;
  }
}

export const kindOf = (file: File): "image" | "document" => (file.type === "application/pdf" || /\.pdf$/i.test(file.name) ? "document" : "image");

/** Uploads one file (resizing photos first). */
export function useUpload(kind?: "image" | "document") {
  const t = useT();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const upload = async (file: File): Promise<Extract<UploadResult, { ok: true }> | null> => {
    setBusy(true);
    setErr(null);
    try {
      const k = kind ?? kindOf(file);
      const prepared = k === "image" ? await prepareImage(file) : file;
      const fd = new FormData();
      fd.set("file", prepared);
      fd.set("kind", k);
      const res = await uploadFile(fd);
      if (!res.ok) {
        setErr(res.error);
        return null;
      }
      return res;
    } catch {
      setErr(t("Yuklashda xatolik. Fayl hajmini tekshiring va qayta urinib koʻring."));
      return null;
    } finally {
      setBusy(false);
    }
  };
  return { busy, err, setErr, upload };
}
