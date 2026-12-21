// Yayınlar ve sunumlar. Veritabanında değil kodda: yılda birkaç kez değişir,
// admin formu ve migration gerektirmez, değişiklik git geçmişinde izlenir.
// Yalnız kabul edilmiş / sunulmuş çalışmalar girer; hakemdeki dergi
// başvuruları kabul gelince eklenir.

import type { Locale } from "@/i18n/routing";

type Bilingual = Record<Locale, string>;

export type Publication = {
  id: string;
  /** Bildiri başlığı, yayımlandığı dilde (İngilizce) */
  title: string;
  authors: string[];
  venue: string;
  /** Kısa künye: yer ve sunum biçimi */
  place: Bilingual;
  /** Sıralama için başlangıç günü (YYYY-AA-GG) */
  date: string;
  dateLabel: Bilingual;
  certificateUrl?: string;
  /** İlgili proje sayfası */
  projectSlug?: string;
};

/** Yazar listesinde vurgulanan isim */
export const SELF_AUTHOR = "Yavuz Çelik";

export const publications: Publication[] = [
  {
    id: "ibima-48",
    title:
      "From Handwritten Production Records to Reliable OEE Indicators: A Confidence-Aware Data Processing and Review System",
    authors: ["Yavuz Çelik", "Serap Çakar Kaman", "Beyza Eken", "Ayşegül Aydın"],
    venue: "48th IBIMA International Conference",
    place: {
      tr: "Sevilla, İspanya · online sunum",
      en: "Seville, Spain · online presentation",
    },
    date: "2026-11-29",
    dateLabel: { tr: "29–30 Kasım 2026", en: "29–30 Nov 2026" },
    certificateUrl: "/certificates/ibima-48-certificate-of-presentation.pdf",
    projectSlug: "formreader",
  },
  {
    id: "iceecit-2026",
    title:
      "Writer-Independent Hybrid OCR with Selective Prediction for Handwritten Turkish Production Forms",
    authors: ["Yavuz Çelik", "Serap Çakar Kaman"],
    venue:
      "2026 IEEE 3rd International Conference on Electrical Engineering, Computer and Information Technology (ICEECIT)",
    place: { tr: "Banyuwangi, Endonezya", en: "Banyuwangi, Indonesia" },
    date: "2026-11-19",
    dateLabel: { tr: "19–20 Kasım 2026", en: "19–20 Nov 2026" },
    projectSlug: "formreader",
  },
];

/** En yeni önce */
export const getPublications = () =>
  [...publications].sort((a, b) => b.date.localeCompare(a.date));
