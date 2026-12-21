import { notFound } from "next/navigation";

// [locale] altında eşleşmeyen tüm yollar → localize 404
export default function CatchAllPage() {
  notFound();
}
