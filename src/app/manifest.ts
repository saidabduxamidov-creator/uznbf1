import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "UZNBF — Uzbekistan Natural Bodybuilding Federation",
    short_name: "UZNBF",
    start_url: "/",
    display: "standalone",
    background_color: "#080808",
    theme_color: "#080808",
    icons: [{ src: "/icon.png", sizes: "512x512", type: "image/png" }],
  };
}
