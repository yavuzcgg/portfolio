// Proje açıklaması markdown'ını `## Başlık` satırlarından bölümlere ayırır.
// Seed'deki tüm projeler "Problem / Çözüm / Teknik Detaylar" düzeninde;
// admin'den farklı düzende girilen metinde bölüm sayısı değişebilir —
// çağıran taraf eksik bölümü yok sayar.

export type ContentSection = {
  /** Sayfa içi bağlantı için: section-1, section-2 … */
  id: string;
  heading: string;
  body: string;
};

export function parseSections(markdown: string): {
  /** İlk başlıktan önceki metin (varsa) */
  intro: string;
  sections: ContentSection[];
} {
  const sections: ContentSection[] = [];
  const intro: string[] = [];
  let current: { heading: string; lines: string[] } | null = null;

  const flush = () => {
    if (!current) return;
    sections.push({
      id: `section-${sections.length + 1}`,
      heading: current.heading,
      body: current.lines.join("\n").trim(),
    });
  };

  for (const line of markdown.split(/\r?\n/)) {
    const match = /^##\s+(.+?)\s*$/.exec(line);
    if (match) {
      flush();
      current = { heading: match[1], lines: [] };
    } else if (current) {
      current.lines.push(line);
    } else {
      intro.push(line);
    }
  }
  flush();

  return { intro: intro.join("\n").trim(), sections };
}

/** Bölümün ilk paragrafı (liste veya ikinci paragraf hariç) */
export function firstParagraph(body: string): string {
  return body.split(/\n\s*\n/)[0]?.trim() ?? "";
}
