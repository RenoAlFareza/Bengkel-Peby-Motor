import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Peby Motor Central — Mekanik Workbench",
    short_name: "Peby Mekanik",
    description:
      "Aplikasi Workbench Mekanik Peby Motor Central untuk update progres servis 5 tahap, catatan kerusakan, dan riwayat plat nomor.",
    start_url: "/mekanik",
    display: "standalone",
    background_color: "#121317",
    theme_color: "#E5C13B",
    icons: [
      {
        src: "/assets/brand/logo-central.webp",
        sizes: "192x192",
        type: "image/webp",
      },
      {
        src: "/assets/brand/logo-central.webp",
        sizes: "512x512",
        type: "image/webp",
      },
    ],
  };
}
