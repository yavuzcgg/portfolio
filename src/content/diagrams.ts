import type { Locale } from "@/i18n/routing";

// Proje diyagramları — slug'a göre.
// Buradaki her düğüm ve etiket, projenin DB'deki açıklamasında geçen bir
// şeyi gösterir; açıklamada olmayan bileşen eklenmez. Bir projenin metni
// değişirse diyagramı da buradan güncellenir.

/** İki dilde aynıysa düz string, değilse dil başına metin */
export type Text = string | { tr: string; en: string };

export function tx(text: Text, locale: Locale): string {
  return typeof text === "string" ? text : text[locale];
}

export type FlowArt =
  | "scan"
  | "normalize"
  | "regions"
  | "recognize"
  | "validate"
  | "structured";

export type FlowNode = {
  label: Text;
  sub?: Text;
  /** external: sistemin dışındaki taraf · key: tasarımın kilit parçası */
  kind?: "external" | "key";
  art?: FlowArt;
};

export type FlowStage = {
  nodes: FlowNode[];
  /** Önceki aşamadan bu aşamaya gelen tel (ilk aşamada yok sayılır) */
  link?: { label?: Text; both?: boolean };
};

export type FlowLayout = {
  /** row: geniş kapsayıcıda yatay · row-wide: çok aşamalı, daha geç yataya geçer */
  direction: "column" | "row" | "row-wide";
  stages: FlowStage[];
  /** Kesikli sınır içine alınan ardışık aşamalar (dahil aralık) */
  group?: { label: Text; from: number; to: number };
};

export type FlowSpec = FlowLayout & { caption: Text };

export const PROJECT_DIAGRAMS: Record<string, FlowSpec> = {
  formreader: {
    direction: "row-wide",
    caption: {
      tr: "FormReader işlem hattı: taranmış el yazısı formdan yapılandırılmış veriye. Kalite katmanı her alanı otomatik kabul ya da insan incelemesine ayırır.",
      en: "FormReader pipeline: from a scanned handwritten form to structured data. The quality layer sends each field to automatic acceptance or human review.",
    },
    stages: [
      {
        nodes: [
          {
            art: "scan",
            label: { tr: "Taranmış form", en: "Scanned form" },
            sub: { tr: "el yazısı · Türkçe", en: "handwritten · Turkish" },
          },
        ],
      },
      {
        nodes: [
          {
            art: "normalize",
            label: {
              tr: "Geometrik normalizasyon",
              en: "Geometric normalization",
            },
            sub: { tr: "şablon öncelikli", en: "template-first" },
          },
        ],
      },
      {
        nodes: [
          {
            art: "regions",
            label: { tr: "Hücre çıkarımı", en: "Cell extraction" },
            sub: { tr: "kanonik hücreler", en: "canonical cells" },
          },
        ],
      },
      {
        nodes: [
          {
            art: "recognize",
            label: { tr: "Tanıma", en: "Recognition" },
            sub: {
              tr: "SVTR + CTC · serbest metinde VLM",
              en: "SVTR + CTC · VLM for free text",
            },
          },
        ],
      },
      {
        nodes: [
          {
            kind: "key",
            art: "validate",
            label: { tr: "Kalite katmanı", en: "Quality layer" },
            sub: {
              tr: "otomatik kabul · insan incelemesi",
              en: "auto-accept · human review",
            },
          },
        ],
      },
      {
        nodes: [
          {
            art: "structured",
            label: { tr: "Yapılandırılmış veri", en: "Structured data" },
            sub: "Excel · JSON",
          },
        ],
      },
    ],
  },

  "b2b-ecommerce-platform": {
    direction: "column",
    caption: {
      tr: "Pazaryerleri, ödeme sağlayıcıları ve istemci uygulamaları tek çekirdekte buluşur; ERP farkları soyutlama katmanının arkasında kalır.",
      en: "Marketplaces, payment providers and client applications meet in one core; ERP differences stay behind the abstraction layer.",
    },
    stages: [
      {
        nodes: [
          {
            kind: "external",
            label: { tr: "Pazaryerleri", en: "Marketplaces" },
            sub: "Trendyol · Hepsiburada · N11 · Shopify",
          },
          {
            kind: "external",
            label: { tr: "Ödeme sağlayıcıları", en: "Payment providers" },
            sub: "Iyzico · PayTR · Param · Paynet · QNB · Tami · e-Tahsilat",
          },
          {
            label: { tr: "İstemci uygulamaları", en: "Client applications" },
            sub: "B2B · B2C",
          },
        ],
      },
      {
        nodes: [
          {
            label: { tr: "Uygulama çekirdeği", en: "Application core" },
            sub: {
              tr: ".NET 8 · ASP.NET Core MVC · çok-kiracılı",
              en: ".NET 8 · ASP.NET Core MVC · multi-tenant",
            },
          },
        ],
      },
      {
        nodes: [
          {
            kind: "key",
            label: { tr: "ERP soyutlama katmanı", en: "ERP abstraction layer" },
            sub: {
              tr: "Logo ve Bay.t aynı kod tabanında",
              en: "Logo and Bay.t in the same codebase",
            },
          },
        ],
      },
      {
        nodes: [
          {
            kind: "external",
            label: "Logo ERP",
            sub: {
              tr: "UnityObjects (COM) · WCF cephesi",
              en: "UnityObjects (COM) · WCF facade",
            },
          },
          { kind: "external", label: "Bay.t ERP" },
        ],
      },
    ],
  },

  "esbi-pdks": {
    direction: "column",
    caption: {
      tr: "Okutmalar mobil uygulamadan, kiosktan ve parmak izi cihazlarından gelir; puantaj, veritabanı bilmeyen ayrı bir kural kütüphanesinde hesaplanır. Her firmanın verisi kendi veritabanındadır.",
      en: "Scans arrive from the mobile app, the kiosk and fingerprint devices; timesheets are computed in a separate rule library that knows nothing about the database. Each company's data lives in its own database.",
    },
    stages: [
      {
        nodes: [
          {
            label: { tr: "Mobil uygulama", en: "Mobile app" },
            sub: "React Native · Expo · QR · NFC",
          },
          {
            label: "Kiosk",
            sub: { tr: "dinamik QR · 30 sn", en: "dynamic QR · 30 s" },
          },
          {
            label: { tr: "Cihaz ajanı", en: "Device agent" },
            sub: { tr: "ZKTeco parmak izi", en: "ZKTeco fingerprint" },
          },
          {
            label: { tr: "Web paneli", en: "Web panel" },
            sub: "React · Mantine",
          },
        ],
      },
      {
        nodes: [
          {
            label: "API",
            sub: {
              tr: ".NET 10 · modüler monolit",
              en: ".NET 10 · modular monolith",
            },
          },
        ],
      },
      {
        nodes: [
          {
            kind: "key",
            label: { tr: "Puantaj kuralları", en: "Timesheet rules" },
            sub: {
              tr: "ayrı kütüphane · birim testli",
              en: "separate library · unit-tested",
            },
          },
          {
            label: "Windows Service",
            sub: { tr: "SMS · e-posta", en: "SMS · email" },
          },
        ],
      },
      {
        nodes: [
          {
            label: { tr: "Katalog veritabanı", en: "Catalog database" },
            sub: "SQL Server",
          },
          {
            label: { tr: "Firma veritabanları", en: "Company databases" },
            sub: { tr: "firma başına ayrı", en: "one per company" },
          },
        ],
      },
    ],
  },

  "esbi-connect": {
    direction: "row",
    caption: {
      tr: "Agent dışarıya doğru bağlanır; müşteri tarafında port açılmaz ve SQL kimlik bilgileri firma dışına çıkmaz.",
      en: "The agent connects outbound; no port is opened on the customer side and SQL credentials never leave the company.",
    },
    group: {
      label: { tr: "MÜŞTERİ AĞI", en: "CUSTOMER NETWORK" },
      from: 2,
      to: 3,
    },
    stages: [
      {
        nodes: [
          {
            label: { tr: "Bulut ürünleri", en: "Cloud products" },
            sub: { tr: "Mutabakat · diğer ürünler", en: "Mutabakat · other products" },
          },
        ],
      },
      {
        link: { both: true, label: { tr: "komut", en: "command" } },
        nodes: [
          {
            label: "Relay",
            sub: {
              tr: "ASP.NET Core · denetim kaydı",
              en: "ASP.NET Core · audit log",
            },
          },
        ],
      },
      {
        link: { both: true, label: "outbound WebSocket" },
        nodes: [
          {
            kind: "key",
            label: "Agent",
            sub: {
              tr: "yalnız şablon sorgular · HMAC",
              en: "template queries only · HMAC",
            },
          },
        ],
      },
      {
        link: { both: true },
        nodes: [
          {
            kind: "external",
            label: { tr: "ERP veritabanı", en: "ERP database" },
            sub: "LOGO · Bay.t · ETA",
          },
        ],
      },
    ],
  },

  "esbi-update-center": {
    direction: "row",
    caption: {
      tr: "Sürümler tek bir API'ye gönderilir; uygulamalar Yenilikler listesini ve yeni sürüm uyarısını aynı yerden okur.",
      en: "Releases are sent to a single API; apps read their What's new list and new-version notice from the same place.",
    },
    stages: [
      {
        nodes: [
          {
            label: { tr: "Sürüm gönderenler", en: "Release sources" },
            sub: {
              tr: "CI · mobil OTA · betik · panel",
              en: "CI · mobile OTA · script · panel",
            },
          },
        ],
      },
      {
        link: { label: { tr: "proje anahtarı", en: "project key" } },
        nodes: [
          {
            kind: "key",
            label: { tr: "Sürüm API'si", en: "Release API" },
            sub: ".NET 10 · SQL Server",
          },
        ],
      },
      {
        link: {},
        nodes: [
          {
            kind: "external",
            label: { tr: "Uygulamalar", en: "Apps" },
            sub: {
              tr: "Yenilikler · yeni sürüm uyarısı",
              en: "What's new · new-version notice",
            },
          },
          {
            kind: "external",
            label: { tr: "Müşteri indirmesi", en: "Customer download" },
            sub: { tr: "kurulum dosyaları", en: "installers" },
          },
        ],
      },
    ],
  },

  "esbi-mutabakat": {
    direction: "row",
    caption: {
      tr: "ERP verisine müşteri ağındaki allow-list'li relay üzerinden erişilir; veritabanı şifresi firma dışına çıkmaz.",
      en: "ERP data is reached through an allow-listed relay inside the customer's network; the database password never leaves the company.",
    },
    group: {
      label: { tr: "MÜŞTERİ AĞI", en: "CUSTOMER NETWORK" },
      from: 2,
      to: 3,
    },
    stages: [
      {
        nodes: [
          {
            kind: "external",
            label: { tr: "Karşı taraf (cari)", en: "Counterparty" },
            sub: { tr: "token'lı onay sayfası", en: "tokenized approval page" },
          },
        ],
      },
      {
        link: {
          both: true,
          label: { tr: "e-posta · onay / itiraz", en: "email · approve / dispute" },
        },
        nodes: [
          {
            label: { tr: "Bulut SaaS", en: "Cloud SaaS" },
            sub: {
              tr: "ASP.NET Core 8 · çok-kiracılı",
              en: "ASP.NET Core 8 · multi-tenant",
            },
          },
        ],
      },
      {
        link: { both: true, label: "IErpDataSource" },
        nodes: [
          {
            kind: "key",
            label: "Relay agent",
            sub: "ESBI-Connect · allow-list",
          },
        ],
      },
      {
        link: { both: true },
        nodes: [
          {
            kind: "external",
            label: { tr: "ERP veritabanı", en: "ERP database" },
            sub: "LOGO · Bay.t",
          },
        ],
      },
    ],
  },

  "esbi-visitor": {
    direction: "row",
    caption: {
      tr: "Ziyaretler cihazda GPS ile damgalanır; API, LOGO cari ekstresini sunar ve bildirimleri kuyruğa alır.",
      en: "Visits are GPS-stamped on the device; the API serves LOGO account statements and queues push notifications.",
    },
    stages: [
      {
        nodes: [
          {
            label: { tr: "Mobil uygulama", en: "Mobile app" },
            sub: "React Native · Expo · GPS",
          },
        ],
      },
      {
        link: { both: true, label: "JWT" },
        nodes: [
          { label: "Web API", sub: "ASP.NET Core 8" },
          {
            label: { tr: "Bildirim kuyruğu", en: "Push queue" },
            sub: {
              tr: "arka plan servisi · Expo Push",
              en: "background service · Expo Push",
            },
          },
        ],
      },
      {
        link: {},
        nodes: [
          { label: "SQL Server", sub: "EF Core" },
          {
            kind: "external",
            label: "LOGO ERP",
            sub: { tr: "cari ekstre", en: "account statements" },
          },
        ],
      },
    ],
  },

  "esbi-mukellef-kontrol": {
    direction: "row",
    caption: {
      tr: "Windows Service, LOGO cari kartlarındaki e-fatura / e-arşiv bayraklarını GİB listesiyle eşit tutar.",
      en: "A Windows Service keeps the e-invoice / e-archive flags on LOGO customer cards in sync with the GİB list.",
    },
    stages: [
      {
        nodes: [
          {
            kind: "external",
            label: "GİB",
            sub: { tr: "kayıtlı mükellef listesi", en: "registered-taxpayer list" },
          },
        ],
      },
      {
        link: { label: { tr: "periyodik çekim", en: "periodic pull" } },
        nodes: [
          {
            label: "Windows Service",
            sub: { tr: "VKN / TCKN doğrulama", en: "VKN / TCKN validation" },
          },
        ],
      },
      {
        link: {},
        nodes: [
          {
            kind: "external",
            label: { tr: "LOGO cari kartları", en: "LOGO customer cards" },
            sub: { tr: "e-fatura · e-arşiv", en: "e-invoice · e-archive" },
          },
        ],
      },
    ],
  },

  daoxin: {
    direction: "row",
    caption: {
      tr: "Vizyondan haftaya inen zincir: hedefler kilometre taşlarına bölünür, hafta en fazla üç odakla planlanır.",
      en: "The chain from vision down to the week: goals split into milestones, and a week is planned with at most three focus items.",
    },
    stages: [
      { nodes: [{ label: { tr: "Vizyon", en: "Vision" } }] },
      { nodes: [{ label: { tr: "Hedefler", en: "Goals" } }] },
      { nodes: [{ label: { tr: "Kilometre taşları", en: "Milestones" } }] },
      {
        nodes: [
          {
            kind: "key",
            label: { tr: "Hafta", en: "The week" },
            sub: { tr: "en fazla üç odak", en: "at most three focus items" },
          },
          {
            label: { tr: "Alışkanlıklar", en: "Habits" },
            sub: { tr: "seri değil, oran", en: "a share, not a streak" },
          },
        ],
      },
    ],
  },
};

export function getProjectDiagram(slug: string): FlowSpec | null {
  return PROJECT_DIAGRAMS[slug] ?? null;
}
