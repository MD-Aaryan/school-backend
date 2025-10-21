-- AlterTable
ALTER TABLE "Image" ADD COLUMN     "folder" TEXT,
ALTER COLUMN "description" DROP NOT NULL;
