import type { MetadataRoute } from "next";

// Ana ekrana ekleme / Android ikonları. Görseller public/ altında,
// src/app/icon.svg ile aynı işaretten üretildi.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Yavuz Çelik — Full Stack .NET Developer",
    short_name: "Yavuz Çelik",
    start_url: "/",
    display: "browser",
    background_color: "#000000",
    theme_color: "#000000",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
