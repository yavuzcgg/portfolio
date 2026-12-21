import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Migrate/CLI için doğrudan bağlantı (Neon'da pooler OLMAYAN URL)
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL!,
  },
});
