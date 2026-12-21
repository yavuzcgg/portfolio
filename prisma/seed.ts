import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

type ProjectSeed = {
  slug: string;
  titleTr: string;
  titleEn: string;
  summaryTr: string;
  summaryEn: string;
  descriptionTr: string;
  descriptionEn: string;
  highlightTr?: string;
  highlightEn?: string;
  techStack: string[];
  category: "WEB" | "MOBILE" | "DESKTOP" | "SERVICE" | "API" | "ACADEMIC";
  /** Verilmezse şemadaki varsayılan: WORK */
  kind?: "WORK" | "PERSONAL";
  liveUrl?: string;
  featured: boolean;
  sortOrder: number;
};

const projects: ProjectSeed[] = [
  {
    slug: "b2b-ecommerce-platform",
    titleTr: "Çok-Kiracılı B2B/B2C E-Ticaret Platformu",
    titleEn: "Multi-Tenant B2B/B2C E-Commerce Platform",
    summaryTr:
      "Bayilik ağı olan firmalar için ERP entegre B2B/B2C e-ticaret platformu. Tek bir çekirdek üründen türetilip farklı sektörlerdeki dört firmaya uyarlandı.",
    summaryEn:
      "An ERP-integrated B2B/B2C e-commerce platform for companies with dealer networks. Derived from a single core product and adapted for four companies in different industries.",
    descriptionTr: `## Problem
Farklı sektörlerdeki bayilik ağına sahip firmalar (motosiklet yedek parça, halı, traktör, tekstil), siparişlerini telefon ve Excel ile alıyor, ERP'ye elle giriyordu. Her müşterinin kendi fiyat listesi, stok kuralı ve ödeme akışı vardı.

## Çözüm
.NET 8 üzerinde, tek çekirdekten türeyen ve müşteri başına özelleştirilebilen çok-kiracılı bir B2B/B2C platformu geliştirdim. Logo ve Bay.t ERP'lerini aynı kod tabanında parametrik destekleyen bir soyutlama kurdum; siparişten faturaya giden döngüyü otomatikleştirdim.

## Teknik Detaylar
- Ortak bir \`IPosPaymentService\` soyutlaması arkasında ödeme sağlayıcıları (Iyzico, PayTR, Param, Paynet, QNB, Tami, e-Tahsilat)
- Pazaryeri siparişlerinin (Trendyol, Hepsiburada, N11, Shopify) arka plan servisleriyle ERP'ye aktarılması
- Logo ERP'nin COM tabanlı UnityObjects API'sini modern uygulamalara açan bir WCF servis cephesi
- SignalR ile gerçek zamanlı online kullanıcı takibi ve bot tespitli analitik
- Güvenlik tarafında PBKDF2, rate limiting, IDOR/XSS/SQLi önlemleri
- N+1 sorgu giderme, cache ve covering index ile performans iyileştirmeleri`,
    descriptionEn: `## Problem
Companies with dealer networks across different industries (motorcycle parts, carpets, tractors, textile) took orders by phone and Excel, then entered them into their ERP by hand. Each client had its own price lists, stock rules and payment flows.

## Solution
I built a multi-tenant B2B/B2C platform on .NET 8, derived from a single core product and customized per client. I designed an abstraction that supports both Logo and Bay.t ERPs in the same codebase, and automated the order-to-invoice cycle.

## Technical Details
- Payment providers (Iyzico, PayTR, Param, Paynet, QNB, Tami, e-Tahsilat) behind a shared \`IPosPaymentService\` abstraction
- Marketplace orders (Trendyol, Hepsiburada, N11, Shopify) pushed to the ERP via background services
- A WCF service facade exposing Logo ERP's COM-based UnityObjects API to modern apps
- Real-time online user tracking and bot-aware analytics with SignalR
- Security work: PBKDF2, rate limiting, IDOR/XSS/SQLi defenses
- Performance improvements through N+1 elimination, caching and covering indexes`,
    highlightTr: ".NET 8 · çok-kiracılı · ERP entegre",
    highlightEn: ".NET 8 · multi-tenant · ERP-integrated",
    techStack: [".NET 8", "ASP.NET Core MVC", "EF Core", "Dapper", "SQL Server", "SignalR", "WCF"],
    category: "WEB",
    featured: true,
    sortOrder: 1,
  },
  {
    slug: "esbi-pdks",
    titleTr: "QR Kodlu Personel Devam Kontrol Sistemi (PDKS)",
    titleEn: "QR-Based Time and Attendance System (PDKS)",
    summaryTr:
      "Personel giriş-çıkışı, izin, vardiya, fazla mesai ve puantajı tek yerde toplayan çok-kiracılı bir PDKS: web yönetim paneli, iOS/Android mobil uygulama ve kiosk ekranı.",
    summaryEn:
      "A multi-tenant time and attendance system that brings check-ins, leave, shifts, overtime and timesheets together: a web admin panel, an iOS/Android mobile app and a kiosk screen.",
    descriptionTr: `## Problem
Birçok firmada giriş-çıkış kayıtları kart okuyucularda, izinler kâğıtta, fazla mesai e-postada duruyor; ay sonunda puantaj bunlardan elle derlenip bordroya aktarılıyor. Kurallar (vardiya, mola, hafta tatili, fazla mesai sınırı) her firmada farklı ve hesap hataları ancak bordrodan sonra fark ediliyor.

## Çözüm
.NET 10 üzerinde modüler monolit bir API, React ile bir web paneli ve React Native + Expo ile bir mobil uygulama geliştiriyorum. Personel telefonuyla kapıdaki QR kodu ya da NFC etiketini okutuyor; okutma sunucuda değerlendiriliyor ve kayıtlardan günlük ve aylık puantaj türetiliyor. Her firmanın verisi ayrı bir veritabanında duruyor; yeni firma panelden açıldığında veritabanı otomatik kuruluyor.

## Teknik Detaylar
- Okutma yöntemleri: kioskta 30 saniyede bir değişen dinamik QR, sabit QR ile konum alanı (geofence) kontrolü, NFC etiketi ve ZKTeco parmak izi cihazları
- ZKTeco cihazlarının protokolünü konuşan, firma ağına kurulan ayrı bir cihaz ajanı
- İnternet yokken okutma telefonda kuyruğa alınıyor, bağlantı gelince gönderiliyor ve yönetici onayına düşüyor
- Puantaj kuralları veritabanı ve HTTP bilmeyen ayrı bir kütüphanede: vardiya eşleştirme, mola, hafta tatili, saatlik izin, fazla mesai sınırı ve ücret hesabı birim testleriyle kilitli
- Katalog veritabanı + firma başına ayrı veritabanı ile çok-kiracılı yapı
- İzin hakkı ve ekstresi, fazla mesai talebi ve onayı, görevler, duyurular, performans, işe alım ve ziyaretçi modülleri
- SMS (Netgsm) ve e-posta bildirimleri, arka plan işleri için Windows Service
- Mobilde OTA güncelleme (expo-updates); IIS'e GitHub Actions self-hosted runner ile dağıtım`,
    descriptionEn: `## Problem
At many companies check-ins live on card readers, leave requests on paper and overtime in email; at the end of the month the timesheet is put together from these by hand and passed to payroll. The rules (shifts, breaks, weekly rest, overtime limits) differ between companies, and calculation errors only show up after payroll.

## Solution
I'm building a modular-monolith API on .NET 10, a web panel with React and a mobile app with React Native + Expo. Employees scan the QR code or NFC tag at the entrance with their phones; each scan is evaluated on the server and daily and monthly timesheets are derived from the records. Each company's data lives in its own database; when a new company is opened from the panel, its database is set up automatically.

## Technical Details
- Check-in methods: a dynamic QR code on a kiosk that changes every 30 seconds, static QR with geofence checks, NFC tags and ZKTeco fingerprint devices
- A separate device agent installed in the company network that speaks the ZKTeco protocol
- Without internet, scans are queued on the phone, sent once the connection returns and routed to manager approval
- Timesheet rules live in a separate library that knows nothing about the database or HTTP: shift pairing, breaks, weekly rest, hourly leave, overtime limits and wage calculation are pinned down with unit tests
- Multi-tenancy with a catalog database plus a separate database per company
- Modules for leave balances and statements, overtime requests and approvals, tasks, announcements, performance, recruitment and visitors
- SMS (Netgsm) and email notifications, a Windows Service for background jobs
- OTA updates on mobile (expo-updates); deployment to IIS through a GitHub Actions self-hosted runner`,
    highlightTr: ".NET 10 · web + mobil + kiosk · firma başına veritabanı",
    highlightEn: ".NET 10 · web + mobile + kiosk · database per tenant",
    techStack: [".NET 10", "ASP.NET Core", "EF Core", "SQL Server", "React", "Mantine", "React Native", "Expo"],
    category: "WEB",
    featured: true,
    sortOrder: 2,
  },
  {
    slug: "esbi-connect",
    titleTr: "Firma İçi ERP Verisine Güvenli Erişim (Agent + Relay)",
    titleEn: "Secure Access to On-Premise ERP Data (Agent + Relay)",
    summaryTr:
      "Müşterinin ERP veritabanına port açmadan ve veritabanı şifresini dışarı vermeden erişen agent + relay platformu. Mutabakat ve diğer ESBİ ürünleri müşteri verisine bunun üzerinden ulaşıyor.",
    summaryEn:
      "An agent + relay platform that reaches a customer's ERP database without opening a port or handing out the database password. Mutabakat and other ESBI products reach customer data through it.",
    descriptionTr: `## Problem
Bulutta çalışan bir ürünün müşterinin kendi sunucusundaki LOGO veya Bay.t veritabanını okuyabilmesi için genelde dışarıya SQL portu açılıyor ya da veritabanı şifresi paylaşılıyordu. İkisi de müşteri için kabul edilmesi zor bir güvenlik riskiydi.

## Çözüm
Müşteri, veritabanı sunucusuna tek bir .exe kuruyor. Bu agent dışarıya doğru (outbound) WebSocket ile relay'e bağlanıyor; bulut ürünü komutu relay'e gönderiyor, relay doğru firmanın agent'ına iletiyor, agent sorguyu firma içinde çalıştırıp sonucu geri döndürüyor. Müşteri tarafında port ya da IP izni gerekmiyor, SQL kimlik bilgileri firma dışına çıkmıyor.

## Teknik Detaylar
- Agent ↔ relay arasında paylaşılan bir protokol kütüphanesi: komut zarfı, HMAC-SHA256 imza, süre sınırı ve tekrar (replay) koruması
- Agent yalnız önceden tanımlı sorgu şablonlarını çalıştırıyor; serbest SQL kabul etmiyor
- Firma başına ayrı token (agent tarafında DPAPI ile şifreli), firma izolasyonu, hız sınırı ve her komut için denetim kaydı
- LOGO, Bay.t ve ETA şemalarında kolon keşfi; firmadan firmaya değişen alanlar sorguya uyarlanıyor
- Agent'ın kendini güncellemesi ve ondan bağımsız çalışan bir gözcü (watchdog) servisiyle kendini onarması
- Tek dosyalık, self-contained .NET 8 Windows servisi`,
    descriptionEn: `## Problem
For a cloud product to read a customer's LOGO or Bay.t database on the customer's own server, the usual options were opening a SQL port to the outside or sharing the database password. Both were security risks customers found hard to accept.

## Solution
The customer installs a single .exe on the database server. This agent connects outbound to a relay over WebSocket; the cloud product sends a command to the relay, the relay forwards it to the right company's agent, and the agent runs the query inside the company and returns the result. No port or IP allowance is needed on the customer side, and SQL credentials never leave the company.

## Technical Details
- A protocol library shared by agent and relay: command envelope, HMAC-SHA256 signatures, expiry and replay protection
- The agent only runs predefined query templates; it does not accept arbitrary SQL
- A separate token per company (DPAPI-encrypted on the agent side), tenant isolation, rate limiting and an audit record for every command
- Column discovery across LOGO, Bay.t and ETA schemas; fields that differ between companies are adapted into the queries
- Agent self-update, plus a separate watchdog service that repairs it independently
- A single-file, self-contained .NET 8 Windows service`,
    highlightTr: "agent + relay · port açmadan · HMAC imzalı",
    highlightEn: "agent + relay · no open ports · HMAC-signed",
    techStack: [".NET 8", "ASP.NET Core", "WebSocket", "Worker Service", "SQLite", "SQL Server"],
    category: "SERVICE",
    featured: false,
    sortOrder: 5,
  },
  {
    slug: "esbi-update-center",
    titleTr: "Güncelleme Merkezi — Sürüm ve Dağıtım Paneli",
    titleEn: "Update Center — Release and Distribution Panel",
    summaryTr:
      "ESBİ projelerinin sürüm kayıtlarını tek yerde toplayan panel ve API. Uygulamalar “Yenilikler” listesini ve yeni sürüm uyarısını buradan okuyor, kurulum dosyaları burada duruyor.",
    summaryEn:
      "A panel and API that collects release records of ESBI projects in one place. Apps read their “What's new” list and new-version notice from it, and installers are hosted here.",
    descriptionTr: `## Problem
Her projenin sürüm notu farklı bir yerde tutuluyordu: bazısı commit mesajlarında, bazısı bir dosyada, bazısı hiç. Müşteriye “bu sürümde ne değişti” göstermek ve kurulum dosyalarını dağıtmak her ürün için ayrı ayrı çözülüyordu.

## Çözüm
.NET 10 ile katmanlı bir API ve React ile bir yönetim paneli geliştirdim. Projeler sürümlerini panelden, hazır betikle ya da tek bir HTTP isteğiyle gönderiyor; uygulamalar müşteriye gösterdikleri Yenilikler listesini ve “yeni sürüm var” uyarısını bu API'den okuyor. Diğer projelerin CI hatları ve mobil OTA güncellemeleri sürüm notunu buraya otomatik yazıyor.

## Teknik Detaylar
- Domain / Application / Infrastructure / Api katmanları; kurallar saf domain sınıflarında ve testli
- Proje başına API anahtarı ile sürüm gönderme, dosya yükleme ve herkese açık indirme bağlantısı
- Pano: güncelleme yoğunluğu grafikleri, ısı haritaları, proje / modül / yayınlayan dağılımı
- Şifre + doğrulayıcı uygulaması ile giriş, kullanıcı yönetimi ve denetim kaydı
- Diğer projelerin kullandığı PowerShell ve bash gönderim betikleri (commit mesajlarından not derleme)
- IIS'e GitHub Actions self-hosted runner ile dağıtım`,
    descriptionEn: `## Problem
Each project kept its release notes somewhere different: some in commit messages, some in a file, some nowhere. Showing a customer “what changed in this version” and distributing installers was solved separately for every product.

## Solution
I built a layered API with .NET 10 and an admin panel with React. Projects submit releases from the panel, with a ready-made script or with a single HTTP request; apps read the “What's new” list and the “new version available” notice they show customers from this API. Other projects' CI pipelines and mobile OTA updates write their release notes here automatically.

## Technical Details
- Domain / Application / Infrastructure / Api layers; rules live in plain domain classes and are tested
- Per-project API keys for submitting releases, uploading files and public download links
- Dashboard: release density charts, heatmaps, breakdowns by project / module / publisher
- Sign-in with password + authenticator app, user management and an audit log
- PowerShell and bash submit scripts used by other projects (notes compiled from commit messages)
- Deployment to IIS through a GitHub Actions self-hosted runner`,
    highlightTr: ".NET 10 · sürüm API'si · Yenilikler akışı",
    highlightEn: ".NET 10 · release API · What's new feed",
    techStack: [".NET 10", "ASP.NET Core", "EF Core", "SQL Server", "React", "Mantine", "TanStack Query"],
    category: "WEB",
    featured: false,
    sortOrder: 6,
  },
  {
    slug: "esbi-mutabakat",
    titleTr: "Cari Mutabakat SaaS'ı",
    titleEn: "Account Reconciliation SaaS",
    summaryTr:
      "LOGO/Bay.t ERP kullanan firmaların cari hesap mutabakatını dijitalleştiren çok-kiracılı bir SaaS.",
    summaryEn:
      "A multi-tenant SaaS that digitalizes account reconciliation for companies running LOGO/Bay.t ERPs.",
    descriptionTr: `## Problem
Cari hesap (BA/BS) mutabakatı; muhasebe ekiplerinin her ay yüzlerce cariye elle e-posta atıp yanıtları Excel'de takip ettiği, yasal zorunluluğu olan yavaş bir süreçti. ERP veritabanı şifresinin dışarı verilmesi de güvenlik riskiydi.

## Çözüm
ASP.NET Core 8 ve Clean Architecture ile çok-kiracılı bir SaaS geliştirdim. Firma carilerine bakiye/ekstre mutabakatı e-postalanıyor; karşı taraf token'lı bir sayfadan onaylıyor ya da itiraz ediyor. ERP verisine, veritabanı şifresini firma dışına çıkarmayan allow-list'li bir relay agent üzerinden erişiliyor.

## Teknik Detaylar
- \`IErpDataSource\` soyutlamasıyla LOGO ve Bay.t desteği tek arayüzde
- Allow-list tabanlı relay (ESBİ-Connect) güvenlik mimarisi
- Süper admin üzerinden müşteri provizyonu, rol tabanlı yetki, denetim günlüğü
- WYSIWYG mail şablon tasarımcısı ve Outlook uyumlu HTML üretimi
- QuestPDF ile ekstre PDF'i, ClosedXML ile Excel, SignalR ile toplu gönderim ilerlemesi
- Zamanlanmış gönderim, hatırlatma e-postaları ve e-posta açılma takibi
- Müşteri sunucularındaki agent'ları panelden izleme: canlı log, uzaktan komut, güncelleme durumu
- Panel kullanıcıları için React Native + Expo mobil uygulama: genel bakış, gönderim başlatma ve ilerleme, bildirim merkezi, OTA güncelleme
- GitHub Actions self-hosted runner ile IIS'e dağıtım`,
    descriptionEn: `## Problem
Account reconciliation was a slow, legally required process where accounting teams emailed hundreds of counterparties by hand every month and tracked replies in Excel. Handing out the ERP database password was also a security risk.

## Solution
I built a multi-tenant SaaS with ASP.NET Core 8 and Clean Architecture. Companies email balance/statement reconciliations to their counterparties, who approve or dispute them through a tokenized page. ERP data is accessed through an allow-listed relay agent, so the database password never leaves the company.

## Technical Details
- LOGO and Bay.t support behind a single \`IErpDataSource\` abstraction
- Allow-list based relay (ESBI-Connect) security architecture
- Customer provisioning from a super-admin panel, role-based access, audit logging
- WYSIWYG mail template designer with Outlook-compatible HTML output
- Statement PDFs via QuestPDF, Excel via ClosedXML, bulk-send progress over SignalR
- Scheduled sends, reminder emails and email-open tracking
- Monitoring the agents on customer servers from the panel: live logs, remote commands, update status
- A React Native + Expo mobile app for panel users: overview, starting sends and tracking progress, a notification center, OTA updates
- Deploys to IIS through a GitHub Actions self-hosted runner`,
    highlightTr: "ASP.NET Core 8 · çok-kiracılı · relay mimarisi",
    highlightEn: "ASP.NET Core 8 · multi-tenant · relay architecture",
    techStack: ["ASP.NET Core 8", "Clean Architecture", "EF Core", "DevExtreme", "QuestPDF", "SignalR", "React Native", "Expo"],
    category: "WEB",
    featured: true,
    sortOrder: 3,
  },
  {
    slug: "esbi-visitor",
    titleTr: "Saha Satış Otomasyonu (Mobil)",
    titleEn: "Field Sales Automation (Mobile)",
    summaryTr:
      "Saha satış ekipleri için GPS damgalı ziyaret takibi, anlık bildirim ve LOGO cari ekstresi sunan mobil uygulama.",
    summaryEn:
      "A mobile app giving field sales teams GPS-stamped visit tracking, push notifications and LOGO account statements.",
    descriptionTr: `## Problem
Saha satış temsilcileri ziyaretlerini kağıda not ediyor, müşteri bakiyesini öğrenmek için ofisi arıyordu. Yöneticilerin sahada kimin nerede olduğuna dair görünürlüğü yoktu.

## Çözüm
React Native 0.81 + Expo 54 (TypeScript) ile bir mobil uygulama ve ASP.NET Core 8 üzerinde JWT korumalı bir Web API geliştirdim. Ziyaretler GPS ile damgalanıyor, yönetici atamaları sunucu taraflı Expo Push ile bildiriliyor, müşterinin LOGO cari ekstresi doğrudan sahada görülebiliyor.

## Teknik Detaylar
- Context tabanlı mimari, NativeWind ile arayüz
- expo-location ile GPS damgalı ziyaret ve konum raporları
- Sunucu taraflı Expo Push bildirim kuyruğu (arka plan servisi)
- LOGO ERP cari ekstresinin mobile taşınması
- Potansiyel müşteri, teklif ve günlük iş kaydı yönetimi ile rapor ekranları
- OTA güncelleme (expo-updates) ve EAS build hattı`,
    descriptionEn: `## Problem
Field sales reps noted visits on paper and called the office to learn customer balances. Managers had no visibility into who was where in the field.

## Solution
I built a mobile app with React Native 0.81 + Expo 54 (TypeScript) and a JWT-protected Web API on ASP.NET Core 8. Visits are GPS-stamped, manager assignments are delivered via server-side Expo Push, and the customer's LOGO account statement can be viewed in the field.

## Technical Details
- Context-based architecture with a NativeWind UI
- GPS-stamped visits and location reports via expo-location
- Server-side Expo Push notification queue (background service)
- LOGO ERP account statements brought to mobile
- Lead, quote and daily-work management plus report screens
- OTA updates (expo-updates) and an EAS build pipeline`,
    highlightTr: "React Native + Expo · GPS ve bildirim · LOGO entegre",
    highlightEn: "React Native + Expo · GPS and push · LOGO-integrated",
    techStack: ["React Native", "Expo", "TypeScript", "ASP.NET Core 8", "JWT", "EF Core", "SQL Server"],
    category: "MOBILE",
    featured: true,
    sortOrder: 4,
  },
  {
    slug: "formreader",
    titleTr: "FormReader — El Yazısı Üretim Formlarından Veri Çıkarma",
    titleEn: "FormReader — Extracting Data from Handwritten Production Forms",
    summaryTr:
      "El yazısıyla doldurulan Türkçe üretim formlarını yapılandırılmış, denetlenebilir veriye dönüştüren hibrit bir OCR sistemi. Sakarya Üniversitesi'ndeki yüksek lisans araştırmamın konusu.",
    summaryEn:
      "A hybrid OCR system that turns handwritten Turkish production forms into structured, reviewable data. It is the subject of my M.Sc. research at Sakarya University.",
    descriptionTr: `## Problem
Üretim tesislerinde duruş süreleri, duruş nedenleri ve fire miktarları hâlâ el yazısıyla kâğıt forma işleniyor, sonra elle bir tabloya aktarılıyor. Bu veriler duruş ve OEE hesaplarına girdiği için, veritabanına sessizce yazılan yanlış bir değer reddedilen bir değerden daha pahalıya mal oluyor.

## Çözüm
Her alanı türüne göre uygun tanıma yoluna yönlendiren ve her çıktıya bir kalite kararı ekleyen hibrit bir işlem hattı geliştirdim. Form önce şablonuna hizalanıyor ve alanlar kendi hücrelerinden okunuyor; kalite katmanı her değeri otomatik kabul ya da insan incelemesi kuyruğuna ayırıyor. Sistem kesin doğruluk vaat etmiyor, belirsizliğini ölçüyor.

## Teknik Detaylar
- Şablon öncelikli geometrik normalizasyon: kanonik hücre koordinatları, satır bandı hizalaması ve form çizgileriyle eşleştirilen ölçek düzeltmesi
- İki PaddleOCR tanıyıcısı birlikte çalışıyor: matbu metin için hazır PP-OCRv5, el yazısı için 105 karakterlik Türkçe sözlükle ince ayarlanan PP-OCRv4 SVTR+CTC
- Tanıyıcı önce 200 bin sentetik satır görüntüsüyle ön eğitildi, sonra gerçek el yazısıyla aşamalı olarak ince ayarlandı
- Serbest metinli açıklamalar için QLoRA ile ince ayarlanan kompakt görsel-dil modelleri: bildirideki Qwen2.5-VL-3B çevrimdışı değerlendirildi; canlı serviste açıklamaları ayrı bir GPU'da çalışan Qwen3-VL-4B okuyor, GPU'ya ulaşılamazsa CTC tanıyıcısına dönülüyor
- Alan türüne göre son işleme: benzer görünümlü karakter düzeltmesi, tarih ayrıştırma, kapalı küme izdüşümü
- Seçici tahmin: yazar-ayrık lojistik kalibratör, anlamsal denetimler ve satır dakikalarının toplamını başlıktaki duruş süresiyle karşılaştıran aritmetik tutarlılık kuralı
- Duruş açıklamalarını karakter n-gram TF-IDF ve lojistik regresyonla kategorilere ayıran sınıflandırıcı
- React + .NET web uygulaması, OCR işlerini CPU üzerinde çalışan Python çekirdeğine iletiyor; sonuçlar ve inceleme işlemleri PostgreSQL'de tutuluyor, Excel ve JSON olarak dışa aktarılıyor
- Okunan kayıtlardan ISO 22400-2 tabanlı OEE hesabı ve rapor paneli; hesap servisi, elle hesaplanmış 30 senaryoyla test ediliyor
- Araştırmadan ayrı bir ticari belge modülü (beta): fiş fotoğraflarını ve e-fatura, e-arşiv, e-irsaliye belgelerini okuyan API, toplu fiş işleme ve Excel/JSON çıktısı

## Değerlendirme
Bildirideki değerlendirme:
- Derlem tek bir form ailesinden 39 form ve 13 gönüllü yazardan oluşuyor; dört yazar eğitimin dışında tutuldu
- Görülmemiş dört yazarda alan düzeyinde tam eşleşme %85,6 (form düzeyinde %95 güven aralığı 81,1–90,6), karakter doğruluğu %95,4
- Aynı tanıyıcı yeniden eğitilmeden tam eşleşme %53,3'ten %85,6'ya çıktı; kazancın çoğu daha büyük modelden değil, hücre konumlamadan ve kapalı küme son işlemeden geldi
- 39 tarama canlı servisten geçirildiğinde alanların %49,1'i otomatik kabul edildi ve bu 287 alanın birinde hata bulundu; inceleme kuyruğundaki 62 hatalı okumanın 24'ü ise incelemeden sonra da kayıtta kaldı
- Sınırlar: tek form ailesi, 13 yazar, tek anotatör. Doğrulama kümesi işlem hattı tasarlanırken izlendiği için kör test sayılmaz

## Yayın
Y. Çelik, S. Çakar Kaman, "Writer-Independent Hybrid OCR with Selective Prediction for Handwritten Turkish Production Forms". ICEECIT 2026'da (19–20 Kasım 2026) sunuldu.

Araştırma, Sakarya Üniversitesi BAP kapsamında desteklenmektedir (Proje No: 2026-29-86-214).`,
    descriptionEn: `## Problem
In manufacturing plants, downtime durations, downtime causes and scrap counts are still written onto paper forms by hand and retyped into a spreadsheet later. Because these values feed downtime and OEE calculations, a wrong value written silently to a database costs more than a rejected one.

## Solution
I built a hybrid pipeline that routes each field to a recognition path suited to its type and attaches a quality decision to every output. The form is first aligned to its template and fields are read from their own cells; a quality layer then sends each value either to automatic acceptance or to a human review queue. The system does not promise guaranteed accuracy; it measures its uncertainty.

## Technical Details
- Template-first geometric normalization: canonical cell coordinates, row-band alignment and a scale correction fitted to the form's ruled lines
- Two PaddleOCR recognizers run side by side: the stock PP-OCRv5 for printed text and a PP-OCRv4 SVTR+CTC model fine-tuned with a 105-character Turkish dictionary for handwriting
- The recognizer was pre-trained on 200K synthetic line images, then fine-tuned in stages on real handwriting
- Compact vision-language models fine-tuned with QLoRA for free-text descriptions: the Qwen2.5-VL-3B of the paper was evaluated offline; in the deployed service a Qwen3-VL-4B on a separate GPU reads the descriptions, with a fallback to the CTC recognizer when the GPU is unreachable
- Type-aware post-processing: look-alike character repair, date parsing, closed-set projection
- Selective prediction: a writer-disjoint logistic calibrator, semantic checks and an arithmetic consistency rule that compares the sum of row minutes with the header total
- A character n-gram TF-IDF and logistic regression classifier that groups downtime descriptions into categories
- A React + .NET web application dispatches OCR jobs to a Python core running on CPU; results and review actions are stored in PostgreSQL and exported as Excel and JSON
- OEE calculation based on ISO 22400-2 and a reporting dashboard on top of the extracted records; the calculation service is tested against 30 hand-computed scenarios
- A commercial document module separate from the research (beta): an API that reads receipt photos and Turkish e-invoice, e-archive and e-waybill documents, with batch receipt processing and Excel/JSON output

## Evaluation
Evaluation in the paper:
- The corpus has 39 forms of one form family from 13 volunteer writers; four writers were held out of training
- On the four unseen writers, field-level exact match is 85.6% (form-level 95% confidence interval 81.1–90.6) and character accuracy is 95.4%
- The same recognizer went from 53.3% to 85.6% exact match without retraining; most of the gain came from cell localization and closed-set post-processing rather than from a larger model
- When the 39 scans were replayed through the deployed service, 49.1% of fields were accepted automatically and one of those 287 fields was wrong; 24 of the 62 misread values in the review queue were still in the record after review
- Limits: one form family, 13 writers, one annotator. The holdout was monitored while the pipeline was designed, so it is not a blind test

## Publication
Y. Çelik, S. Çakar Kaman, "Writer-Independent Hybrid OCR with Selective Prediction for Handwritten Turkish Production Forms". Presented at ICEECIT 2026 (19–20 November 2026).

The research is supported by Sakarya University BAP (Project No. 2026-29-86-214).`,
    highlightTr: "Araştırma · ICEECIT 2026'da sunuldu · devam ediyor",
    highlightEn: "Research · presented at ICEECIT 2026 · ongoing",
    techStack: [
      "Python",
      "PaddleOCR",
      "SVTR + CTC",
      "OpenCV",
      "Vision-Language Models",
      "QLoRA",
      "React",
      ".NET",
      "PostgreSQL",
    ],
    category: "ACADEMIC",
    featured: true,
    sortOrder: 0,
  },
  {
    slug: "esbi-mukellef-kontrol",
    titleTr: "Mükellef Kontrol — GİB ↔ LOGO Senkronizasyonu",
    titleEn: "Taxpayer Sync (GİB ↔ LOGO)",
    summaryTr:
      "GİB e-fatura/e-arşiv kayıtlı mükellef listesini çekip LOGO cari kartlarıyla senkronize eden WinForms ve Windows Service ürünü.",
    summaryEn:
      "A WinForms and Windows Service product that pulls the GİB e-invoice/e-archive registered-taxpayer list and syncs it with LOGO customer cards.",
    descriptionTr: `## Problem
Bir carinin e-fatura/e-arşiv mükellefi olup olmadığı LOGO'da güncel tutulmadığında yanlış belge tipi kesiliyordu. GİB mükellef listesini elle kontrol etmek çok sayıda cari için mümkün değildi.

## Çözüm
.NET Framework 4.8 WinForms arayüzü ve sürekli çalışan bir Windows Service geliştirdim. Servis, GİB kayıtlı mükellef listesini periyodik çekip LOGO cari kartlarındaki e-fatura/e-arşiv bayraklarını güncelliyor; VKN/TCKN'leri algoritmik olarak doğruluyor.

## Teknik Detaylar
- VKN/TCKN algoritmik doğrulama (geçersiz kayıtların ayıklanması)
- Windows Service ile periyodik otomatik senkronizasyon
- DPAPI ile şifreli bağlantı bilgisi saklama
- Makine kimliğine bağlı lisanslama ve FTP üzerinden otomatik güncelleme
- Inno Setup ile tek paket kurulum ve dağıtım`,
    descriptionEn: `## Problem
When a counterparty's e-invoice/e-archive taxpayer status was not kept current in LOGO, the wrong document type got issued. Checking the GİB taxpayer list by hand was not feasible for large customer lists.

## Solution
I built a .NET Framework 4.8 WinForms UI together with a continuously running Windows Service. The service periodically pulls the GİB registered-taxpayer list and updates the e-invoice/e-archive flags on LOGO customer cards, validating tax/ID numbers algorithmically.

## Technical Details
- Algorithmic VKN/TCKN validation (filtering out invalid records)
- Periodic automatic sync through a Windows Service
- Encrypted connection storage with DPAPI
- Machine-bound licensing and automatic updates over FTP
- Single-package install and distribution with Inno Setup`,
    highlightTr: "GİB entegre · WinForms + Windows Service",
    highlightEn: "GİB-integrated · WinForms + Windows Service",
    techStack: [".NET Framework 4.8", "WinForms", "Windows Service", "SQL Server", "DPAPI", "Inno Setup"],
    category: "DESKTOP",
    featured: false,
    sortOrder: 7,
  },
  {
    slug: "daoxin",
    titleTr: "Daoxin — Hedef ve Alışkanlık Planlayıcı",
    titleEn: "Daoxin — Goal and Habit Planner",
    summaryTr:
      "Uzun vadeli hedefleri kilometre taşlarına, haftalık odağa ve dürüst bir ilerleme kaydına dönüştüren kişisel planlayıcı. Kaçan günü ceza saymaz.",
    summaryEn:
      "A personal planner that turns long-term goals into milestones, a weekly focus and an honest record of progress. A missed day is not a failure.",
    descriptionTr: `## Problem
Alışkanlık uygulamalarının çoğu kesintisiz gün serisine dayanıyor: bir gün kaçınca seri sıfırlanıyor, geciken işler kırmızı bir listeye dönüşüyor. Yıllık hedef ile bugün yapılacak iş arasındaki bağ da çoğu zaman kopuk kalıyor.

## Çözüm
Vizyon, hedef, kilometre taşı ve haftayı tek bir zincirde birleştiren iki dilli bir web uygulaması geliştirdim. Hafta en fazla üç odakla planlanıyor; alışkanlıklar seriyle değil hafta içindeki oranla ("3/4") ölçülüyor, dinlenme ve atlanan gün olağan durumlar sayılıyor. Uygulama şu an kapalı alfada; herkese açık demo, her ziyaretçiye kurgusal verilerle dolu, 24 saat sonra silinen özel bir kopya açıyor.

## Teknik Detaylar
- Next.js 16 (App Router, Server Actions), React 19 ve TypeScript; Drizzle ile PostgreSQL 18
- Alışkanlık takvimi, hedef değer ve hedef değişiklikleri üzerine yazılmadan eklenir; geçmiş haftalar kendi kurallarıyla kalır
- Better Auth ile passkey, yedek olarak parola + TOTP; genel kayıt kapalı
- Her sorgu oturumdaki kişiyle sınırlı; bir hesabın başkasının kaydını okuyamadığı testlerle denetleniyor
- İstek başına nonce kullanan katı Content Security Policy, CI'da bağımlılık ve statik güvenlik taramaları
- Birim, gerçek PostgreSQL üzerinde entegrasyon ve Playwright uçtan uca testleri
- Tüm verinin okunabilir Markdown ya da eksiksiz JSON olarak dışa aktarımı
- Docker ve Caddy ile VPS'e dağıtım, her gece şifreli yedek ve geri yükleme tatbikatı`,
    descriptionEn: `## Problem
Most habit apps are built on unbroken streaks: miss one day and the streak resets, while late tasks pile up in a red list. The link between a yearly goal and what to do today is often missing too.

## Solution
I built a bilingual web app that joins vision, goals, milestones and the week in one chain. A week is planned with at most three focus items; habits are measured by the share done within the week ("3/4") rather than by streaks, and rest or skipped days are normal states. The app is in private alpha; the public demo gives each visitor a private copy filled with fictional data, deleted after 24 hours.

## Technical Details
- Next.js 16 (App Router, Server Actions), React 19 and TypeScript; PostgreSQL 18 with Drizzle
- Changes to habit schedules, targets and goals are appended, never overwritten, so past weeks keep their own rules
- Passkeys through Better Auth, with password + TOTP as the fallback; public sign-up is closed
- Every query is scoped to the signed-in person, and tests check that one account cannot read another's records
- A strict Content Security Policy with a nonce per request, plus dependency and static security scans in CI
- Unit tests, integration tests on a real PostgreSQL and Playwright end-to-end tests
- Export of all data as readable Markdown or complete JSON
- Deployed to a VPS with Docker and Caddy, with nightly encrypted backups and a restore drill`,
    highlightTr: "Kapalı alfa · herkese açık demo",
    highlightEn: "Private alpha · public demo",
    techStack: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "PostgreSQL",
      "Drizzle ORM",
      "Better Auth",
      "Tailwind CSS",
      "Playwright",
      "Docker",
    ],
    category: "WEB",
    kind: "PERSONAL",
    liveUrl: "https://daoxin-demo.yavuzcelik.com",
    featured: false,
    sortOrder: 8,
  },
];

const skills: Array<{
  name: string;
  category:
    | "BACKEND"
    | "FRONTEND"
    | "MOBILE"
    | "DESKTOP"
    | "DATABASE"
    | "INTEGRATION"
    | "DATA_AI"
    | "DEVOPS"
    | "SECURITY";
  level: number;
  sortOrder: number;
}> = [
  { name: "C#", category: "BACKEND", level: 5, sortOrder: 0 },
  { name: "ASP.NET Core", category: "BACKEND", level: 5, sortOrder: 1 },
  { name: ".NET 8", category: "BACKEND", level: 5, sortOrder: 2 },
  { name: "ASP.NET Web API", category: "BACKEND", level: 5, sortOrder: 3 },
  { name: "SignalR", category: "BACKEND", level: 4, sortOrder: 4 },
  { name: "Clean Architecture", category: "BACKEND", level: 4, sortOrder: 5 },
  { name: "TypeScript", category: "FRONTEND", level: 4, sortOrder: 0 },
  { name: "React", category: "FRONTEND", level: 4, sortOrder: 1 },
  { name: "Next.js", category: "FRONTEND", level: 3, sortOrder: 2 },
  { name: "Tailwind CSS", category: "FRONTEND", level: 4, sortOrder: 3 },
  { name: "Razor", category: "FRONTEND", level: 4, sortOrder: 4 },
  { name: "React Native", category: "MOBILE", level: 4, sortOrder: 0 },
  { name: "Expo", category: "MOBILE", level: 4, sortOrder: 1 },
  { name: "WinForms", category: "DESKTOP", level: 5, sortOrder: 0 },
  { name: "DevExpress", category: "DESKTOP", level: 4, sortOrder: 1 },
  { name: "Windows Service", category: "DESKTOP", level: 4, sortOrder: 2 },
  { name: "SQL Server", category: "DATABASE", level: 5, sortOrder: 0 },
  { name: "PostgreSQL", category: "DATABASE", level: 3, sortOrder: 1 },
  { name: "EF Core", category: "DATABASE", level: 5, sortOrder: 2 },
  { name: "Dapper", category: "DATABASE", level: 5, sortOrder: 3 },
  { name: "Redis", category: "DATABASE", level: 3, sortOrder: 4 },
  { name: "Logo ERP", category: "INTEGRATION", level: 5, sortOrder: 0 },
  { name: "Bay.t ERP", category: "INTEGRATION", level: 5, sortOrder: 1 },
  { name: "REST API", category: "INTEGRATION", level: 5, sortOrder: 2 },
  { name: "SOAP / WCF", category: "INTEGRATION", level: 4, sortOrder: 3 },
  { name: "RabbitMQ", category: "INTEGRATION", level: 3, sortOrder: 4 },
  { name: "Marketplace APIs", category: "INTEGRATION", level: 4, sortOrder: 5 },
  { name: "Python", category: "DATA_AI", level: 4, sortOrder: 0 },
  { name: "OpenCV", category: "DATA_AI", level: 3, sortOrder: 1 },
  { name: "PaddleOCR", category: "DATA_AI", level: 3, sortOrder: 2 },
  { name: "Computer Vision", category: "DATA_AI", level: 3, sortOrder: 3 },
  { name: "Vision-Language Models", category: "DATA_AI", level: 3, sortOrder: 4 },
  { name: "Docker", category: "DEVOPS", level: 3, sortOrder: 0 },
  { name: "GitHub Actions", category: "DEVOPS", level: 4, sortOrder: 1 },
  { name: "IIS", category: "DEVOPS", level: 4, sortOrder: 2 },
  { name: "Git", category: "DEVOPS", level: 5, sortOrder: 3 },
  { name: "JWT", category: "SECURITY", level: 4, sortOrder: 0 },
  { name: "PBKDF2 / BCrypt", category: "SECURITY", level: 4, sortOrder: 1 },
  { name: "AES", category: "SECURITY", level: 4, sortOrder: 2 },
  { name: "Rate Limiting", category: "SECURITY", level: 4, sortOrder: 3 },
];

const experiences = [
  {
    company: "Sakarya Üniversitesi",
    // Ücretli bir pozisyon değil, yüksek lisans tez araştırması (2026-09-10'da
    // netleşti): unvan buna göre, CV'deki çerçeveyle aynı.
    roleTr: "Yüksek Lisans Tez Araştırmacısı",
    roleEn: "M.Sc. Thesis Researcher",
    descriptionTr:
      "Veri Bilimi ve Yapay Zeka yüksek lisans tezim kapsamında, el yazısıyla doldurulan Türkçe üretim formlarından yapılandırılmış veri çıkaran FormReader sistemini geliştiriyorum. Şablon öncelikli geometrik normalizasyon, PaddleOCR/SVTR tabanlı tanıma modelleri, serbest metin alanları için görsel-dil modelleri ve insan doğrulamalı bir kalite katmanı üzerinde çalışıyor, değerlendirmeleri eğitimde görülmemiş yazarlarla yapıyorum. Çalışmayla ilgili bildirileri Kasım 2026'da ICEECIT 2026 (IEEE) ve 48. IBIMA konferanslarında sundum. Araştırma, Sakarya Üniversitesi BAP kapsamında desteklenmektedir.",
    descriptionEn:
      "For my M.Sc. thesis in Data Science and AI, I develop FormReader, a system that extracts structured data from handwritten Turkish production forms. I work on template-first geometric normalization, PaddleOCR/SVTR-based recognition models, vision-language models for free-text fields and a human-in-the-loop quality layer, and evaluate them on writers unseen during training. I presented papers on the work at ICEECIT 2026 (IEEE) and the 48th IBIMA Conference in November 2026. The research is supported by Sakarya University BAP.",
    location: "Türkiye",
    startDate: new Date("2026-01-01"),
    endDate: null,
    sortOrder: 1,
  },
  {
    company: "Esbi Bilişim ve Telekomünikasyon",
    roleTr: "Full Stack .NET Developer",
    roleEn: "Full Stack .NET Developer",
    descriptionTr:
      "C#, .NET Core ve ilgili teknolojilerle B2B/B2C iş uygulamaları geliştiriyor ve mevcut sistemlerin bakımını yapıyorum. ERP sistemleri, pazaryerleri, ödeme sağlayıcıları ve şirket içi uygulamalar arasında REST API entegrasyonları yazıyorum. Ayrıca React Native/Expo ile saha satış ve personel devam kontrol (PDKS) mobil uygulamaları, Windows Forms ve DevExpress ile CRM, raporlama ve fatura yönetimi uygulamaları geliştiriyorum.",
    descriptionEn:
      "I develop and maintain B2B/B2C business applications using C#, .NET Core and related technologies. I build REST API integrations between ERP systems, marketplaces, payment providers and internal applications, and also work on field-sales and time-and-attendance mobile apps with React Native/Expo and on CRM, reporting and invoice management applications with Windows Forms and DevExpress.",
    location: "Türkiye",
    startDate: new Date("2023-09-01"),
    endDate: null,
    sortOrder: 0,
  },
  {
    company: "Kurumsal Yazılım A.Ş. (HarmonyERP)",
    roleTr: "Yazılım Stajyeri",
    roleEn: "Software Intern",
    descriptionTr:
      "Fiş ve fatura gibi finansal dokümanları işlemek için C# tabanlı masaüstü araçları geliştirdim. Doküman görüntülerinden bilgi çıkarmak ve doğrulamak için OCR ve görüntü işleme teknikleri üzerinde çalıştım; çıkarılan veriyi mevcut veritabanı süreçlerine bağladım.",
    descriptionEn:
      "Developed C#-based desktop tools for processing financial documents such as receipts and invoices. I worked with OCR and image-processing techniques to extract and validate information from document images, and integrated the extracted data with existing database workflows.",
    location: "Türkiye",
    startDate: new Date("2022-06-01"),
    endDate: new Date("2022-07-31"),
    sortOrder: 2,
  },
];

async function main() {
  console.log("Seeding...");

  // Siteden çıkarılan projeler: seed'den silinmeleri canlı DB'den silmez,
  // o yüzden burada açıkça kaldırılıyor. İçerikleri git geçmişinde duruyor.
  const removedSlugs = [
    "bayt-integration",
    "passmail",
    "lisans-olusturma",
    "gsf-misir-alim",
    "esbi-mustahsil",
  ];
  const removed = await prisma.project.deleteMany({
    where: { slug: { in: removedSlugs } },
  });
  if (removed.count) console.log(`  ${removed.count} eski proje kaldırıldı`);

  for (const p of projects) {
    await prisma.project.upsert({
      where: { slug: p.slug },
      update: { ...p },
      create: { ...p },
    });
  }
  console.log(`  ${projects.length} proje`);

  for (const s of skills) {
    await prisma.skill.upsert({
      where: { name_category: { name: s.name, category: s.category } },
      update: { level: s.level, sortOrder: s.sortOrder },
      create: s,
    });
  }
  console.log(`  ${skills.length} skill`);

  // Unvanı değişen kayıtlar: anahtar company+roleTr olduğu için eskisi kendiliğinden
  // silinmez, burada açıkça kaldırılıyor
  await prisma.experience.deleteMany({
    where: { company: "Sakarya Üniversitesi", roleTr: "Araştırmacı Mühendis" },
  });

  // Experience: upsert için doğal anahtar yok — company+roleTr ile bul, yoksa oluştur
  for (const e of experiences) {
    const existing = await prisma.experience.findFirst({
      where: { company: e.company, roleTr: e.roleTr },
    });
    if (existing) {
      await prisma.experience.update({ where: { id: existing.id }, data: e });
    } else {
      await prisma.experience.create({ data: e });
    }
  }
  console.log(`  ${experiences.length} deneyim`);

  // Metin alanları seed'den yönetilir; sayaçlar ve iletişim bilgileri admin
  // panelinden değiştirilebilsin diye bilerek update dışında bırakıldı.
  const settingsContent = {
    heroTitleTr: "Yavuz Çelik",
    heroTitleEn: "Yavuz Çelik",
    heroSubtitleTr: "Full Stack .NET Developer",
    heroSubtitleEn: "Full Stack .NET Developer",
    taglineTr:
      "Backend tarafında C# ve .NET ile çalışan bir Full Stack geliştiriciyim. Web, mobil ve masaüstü uygulamalar ile ERP entegrasyonları üzerinde çalışıyorum.",
    taglineEn:
      "A Full Stack developer working mainly on the backend with C# and .NET. I build web, mobile and desktop applications, and integrations with ERP systems.",
    aboutTr:
      "Backend geliştirme tarafında C# ve .NET teknolojilerine odaklanan bir Full Stack geliştiriciyim. Web, mobil ve masaüstü uygulamalar geliştirmenin yanı sıra ERP sistemleri, ödeme sağlayıcıları ve harici servislerle entegrasyonlar üzerinde çalışıyorum. Sakarya Üniversitesi Veri Bilimi ve Yapay Zeka yüksek lisans programına devam ediyorum; araştırmam, el yazısıyla doldurulan Türkçe üretim formlarından OCR, bilgisayarlı görü ve görsel-dil modelleriyle yapılandırılmış veri çıkaran FormReader sistemi üzerine. Backend mimarileri, doküman yapay zekası, OCR ve uygulamalı makine öğrenmesi alanlarıyla ilgileniyorum.",
    aboutEn:
      "I'm a Full Stack developer focused on backend development with C# and .NET. Besides building web, mobile and desktop applications, I work on integrations with ERP systems, payment providers and external services. I'm currently pursuing an M.Sc. in Data Science and Artificial Intelligence at Sakarya University; my research is on FormReader, a system that extracts structured data from handwritten Turkish production forms using OCR, computer vision and vision-language models. I'm interested in backend architecture, document AI, OCR and applied machine learning.",
    metaDescTr:
      "Yavuz Çelik — Full Stack .NET Developer. C# ve .NET ile backend geliştirme, ERP entegrasyonları, web, mobil ve masaüstü uygulamalar.",
    metaDescEn:
      "Yavuz Çelik — Full Stack .NET Developer. Backend development with C# and .NET, ERP integrations, web, mobile and desktop applications.",
  };

  await prisma.siteSettings.upsert({
    where: { id: 1 },
    update: settingsContent,
    create: {
      id: 1,
      ...settingsContent,
      statsYears: 3,
      statsProjects: 20,
      statsUsers: 15000,
      email: "yavuz@yavuzcelik.com",
      githubUrl: "https://github.com/yavuzcgg",
      linkedinUrl: "https://www.linkedin.com/in/yavuzcgg",
    },
  });
  console.log("  site ayarları");

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    // Eski/değişmiş e-postalı admin kayıtlarını temizle (tek admin ilkesi)
    await prisma.adminUser.deleteMany({ where: { email: { not: adminEmail } } });
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await prisma.adminUser.upsert({
      where: { email: adminEmail },
      update: {},
      create: { email: adminEmail, passwordHash },
    });
    console.log(`  admin: ${adminEmail}`);
  } else {
    console.warn("  ADMIN_EMAIL/ADMIN_PASSWORD tanımlı değil — admin oluşturulmadı");
  }

  console.log("Seed tamamlandı.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
