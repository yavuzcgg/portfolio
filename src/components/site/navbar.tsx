"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { ThemeToggle } from "./theme-toggle";
import { LocaleToggle } from "./locale-toggle";
import { EASE_OUT } from "@/components/motion/reveal";
import { pad2 } from "./ui";
import { BrandMark } from "./brand-mark";

const SECTIONS = ["about", "skills", "projects", "experience", "contact"] as const;

export function Navbar() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const onHome = pathname === "/";
  const [active, setActive] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Scroll-spy: aktif bölüm her scroll'da deterministik hesaplanır
  // (IntersectionObserver yukarı çıkarken çizgiyi takılı bırakıyordu),
  // ama kare başına en fazla bir kez — rAF ile seyreltilir.
  useEffect(() => {
    let frame = 0;
    const compute = () => {
      frame = 0;
      setScrolled(window.scrollY > 8);
      if (!onHome) {
        setActive(null);
        return;
      }
      const line = window.innerHeight * 0.4; // viewport'un %40 çizgisi
      let current: string | null = null;
      for (const id of SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current); // hero'dayken null → çizgi gizli
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(compute);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [onHome]);

  // Mobil menü: scroll kilidi + Escape + gerçek focus trap
  useEffect(() => {
    if (!menuOpen) return;
    document.body.style.overflow = "hidden";
    // Açılışta odağı menünün ilk linkine taşı
    menuRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        return;
      }
      if (e.key === "Tab" && menuRef.current) {
        const focusables = Array.from(
          menuRef.current.querySelectorAll<HTMLElement>("a, button"),
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    const toggle = toggleRef.current;
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      // Kapanışta odak hamburger'a geri döner
      toggle?.focus();
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 border-b transition-[background-color,border-color] duration-300 ${
          scrolled || menuOpen
            ? "border-border-token bg-bg/80 backdrop-blur-md"
            : "border-transparent"
        }`}
      >
        <nav
          aria-label={t("primary")}
          className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 md:px-8"
        >
          <Link
            href="/"
            className="flex min-h-10 items-center gap-2.5 text-[15px] font-medium tracking-tight text-text-primary"
            aria-label={t("home")}
            onClick={() => setMenuOpen(false)}
          >
            <BrandMark className="size-5" />
            Yavuz Çelik
          </Link>

          {/* Desktop nav */}
          <ul className="hidden items-center gap-1 lg:flex">
            {SECTIONS.map((id) => {
              const isActive = active === id;
              const linkClass = `relative block px-3 py-2 text-sm transition-colors duration-200 ${
                isActive
                  ? "text-text-primary"
                  : "text-text-secondary hover:text-text-primary"
              }`;
              const indicator = isActive && (
                <motion.span
                  layoutId="nav-indicator"
                  className="absolute inset-x-3 bottom-0.5 h-px bg-text-primary"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              );
              return (
                <li key={id} className="relative">
                  {onHome ? (
                    <a
                      href={`#${id}`}
                      className={linkClass}
                      aria-current={isActive ? "location" : undefined}
                    >
                      {t(id)}
                      {indicator}
                    </a>
                  ) : (
                    <Link href={`/#${id}`} className={linkClass}>
                      {t(id)}
                      {indicator}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-1">
            <LocaleToggle />
            <ThemeToggle />
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? t("closeMenu") : t("openMenu")}
              aria-expanded={menuOpen}
              className="flex size-10 cursor-pointer items-center justify-center rounded-md text-text-secondary transition-colors duration-200 hover:bg-surface-3 hover:text-text-primary lg:hidden"
            >
              {menuOpen ? (
                <X className="size-5" strokeWidth={1.75} />
              ) : (
                <Menu className="size-5" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobil tam ekran menü — header'ın DIŞINDA olmak zorunda: header'daki
          backdrop-blur, içindeki position:fixed öğeler için kapsayıcı blok
          oluşturuyor ve overlay 64px'lik header kutusuna hapsoluyordu
          (arka plan görünmüyor, liste taşarak çiziliyordu). */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            ref={menuRef}
            role="dialog"
            aria-modal="true"
            aria-label={t("menu")}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.2 } }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            className="fixed inset-0 top-16 z-30 overflow-y-auto bg-bg lg:hidden"
          >
            <motion.ul
              initial="hidden"
              animate="visible"
              variants={{ visible: { transition: { staggerChildren: 0.04 } } }}
              className="mx-auto flex max-w-6xl flex-col px-6 py-6 md:px-8"
            >
              {SECTIONS.map((id, i) => {
                const itemClass =
                  "flex items-baseline gap-4 border-b border-border-token py-4 text-2xl font-medium tracking-tight text-text-primary";
                const content = (
                  <>
                    <span className="label text-text-secondary">{pad2(i + 1)}</span>
                    {t(id)}
                  </>
                );
                return (
                  <motion.li
                    key={id}
                    variants={{
                      hidden: { opacity: 0, y: 12 },
                      visible: {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.3, ease: EASE_OUT },
                      },
                    }}
                  >
                    {onHome ? (
                      <a
                        href={`#${id}`}
                        onClick={() => setMenuOpen(false)}
                        className={itemClass}
                      >
                        {content}
                      </a>
                    ) : (
                      <Link
                        href={`/#${id}`}
                        onClick={() => setMenuOpen(false)}
                        className={itemClass}
                      >
                        {content}
                      </Link>
                    )}
                  </motion.li>
                );
              })}
            </motion.ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
