-- CreateEnum
CREATE TYPE "ProjectKind" AS ENUM ('WORK', 'PERSONAL');

-- CreateEnum
CREATE TYPE "ProjectStatus" AS ENUM ('SHIPPED', 'IN_PROGRESS');

-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "kind" "ProjectKind" NOT NULL DEFAULT 'WORK',
ADD COLUMN     "status" "ProjectStatus" NOT NULL DEFAULT 'SHIPPED';
