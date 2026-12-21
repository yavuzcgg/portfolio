// İletişim formu spam puanlayıcı.
// Honeypot ve hız sınırı basit botları keser; buraya gelen spam'in neredeyse
// tamamı tarayıcı otomasyonu/insan eliyle gönderilen "SEO/pazarlama" şablonları.
// Mesaj SİLİNMEZ: puanı eşiği aşanlar spam olarak işaretlenip admin panelde ayrı
// kutuda gösterilir — yanlış pozitif olursa tek tıkla geri alınır.

const SITE_HOST = "yavuzcelik.com";

// "Hello http://yavuzcelik.com," / "Hi yavuzcelik.com," — gerçek insan böyle hitap etmez
const GREETING_WITH_DOMAIN =
  /^\s*(hi|hello|hey|dear|greetings)\b[^\n]{0,40}yavuzcelik\.com/i;

// Her eşleşme +1 (aynı kalıbın tekrarları sayılmaz)
const KEYWORDS: RegExp[] = [
  /\bseo\b/i,
  /\b(1st|first) page\b/i,
  /\brank(ing|s)?\b/i,
  /\bgoogle\b/i,
  /\bbacklinks?\b/i,
  /\btraffic\b/i,
  /\bdigital marketing\b/i,
  /\bsocial media marketing\b/i,
  /\blead generation\b/i,
  /\bsearch engine\b/i,
  /\bguaranteed?\b/i,
  /\bppc\b/i,
  /\b(re)?design\b/i,
  /\bour (services|prices|team|work)\b/i,
  /\bsamples? of our\b/i,
  /\bquote\b/i,
  /\bproposal\b/i,
  /\breply to this\b/i,
  /\bawaiting (a |your )?reply\b/i,
  /\bsubmit\b/i,
  /\bindex(ing)?\b/i,
  /\bvideo\b/i,
  /\badvertis(e|ing)\b/i,
  /\bwarm regards\b/i,
  /\busd\b|\$\d+/i,
];

export type SpamVerdict = { spam: boolean; score: number; reasons: string[] };

export function scoreSpam(input: {
  message: string;
  name: string;
  email: string;
  /** Formun ekranda açılmasından gönderime kadar geçen ms (bilinmiyorsa undefined) */
  elapsedMs?: number;
}): SpamVerdict {
  const { message } = input;
  const reasons: string[] = [];
  let score = 0;

  // 1) Selamlama satırında site adı
  if (GREETING_WITH_DOMAIN.test(message)) {
    score += 2;
    reasons.push("greeting-addresses-domain");
  }

  // 2) Mesajda site adı geçiyor
  if (message.toLowerCase().includes(SITE_HOST)) {
    score += 1;
    reasons.push("mentions-domain");
  }

  // 3) Birden fazla link
  const urls = message.match(/https?:\/\/|www\./gi)?.length ?? 0;
  if (urls >= 2) {
    score += 2;
    reasons.push(`urls:${urls}`);
  }

  // 4) Pazarlama jargonu
  let kw = 0;
  for (const re of KEYWORDS) if (re.test(message)) kw++;
  if (kw > 0) {
    score += kw;
    reasons.push(`keywords:${kw}`);
  }

  // 5) İnsan için imkânsız hız (sayfa açılır açılmaz gönderim)
  if (
    input.elapsedMs !== undefined &&
    input.elapsedMs >= 0 &&
    input.elapsedMs < 3000
  ) {
    score += 3;
    reasons.push(`too-fast:${input.elapsedMs}ms`);
  }

  return { spam: score >= 5, score, reasons };
}
