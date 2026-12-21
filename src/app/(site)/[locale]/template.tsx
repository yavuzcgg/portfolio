"use client";

import { useEffect, useState } from "react";

// Sayfa geçişi — yalnızca giriş fade'i (App Router'da exit animasyonu kırılgan).
// İlk yüklemede uygulanmaz: içerik SSR'da görünür gelir, hydration beklemez.
let hydrated = false;

export default function Template({ children }: { children: React.ReactNode }) {
  const [animate] = useState(() => hydrated);

  useEffect(() => {
    hydrated = true;
  }, []);

  return <div className={animate ? "page-in" : undefined}>{children}</div>;
}
