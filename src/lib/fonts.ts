import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";

// latin-ext: Türkçe karakterler (ç, ğ, ı, ö, ş, ü) için zorunlu
// Başlık ve gövde aynı aile: --font-heading, globals.css'te --font-body'ye bağlanır.
export const plexSans = IBM_Plex_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-body",
  display: "swap",
});

// Teknik etiketler, künye satırları ve diyagram düğümleri
export const plexMono = IBM_Plex_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const fontVariables = `${plexSans.variable} ${plexMono.variable}`;
