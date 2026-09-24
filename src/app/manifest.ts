import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "UZNBF — Oʻzbekiston tabiiy bodibilding federatsiyasi",
    short_name: "UZNBF",
    start_url: "/uz",
    display: "standalone",
    background_color: "#080808",
    theme_color: "#080808",
    icons: [{ src: "/icon.png", sizes: "512x512", type: "image/png" }],
  };
}
