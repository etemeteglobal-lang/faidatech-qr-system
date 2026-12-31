-- Add optional vanity handles to QR records. Existing /r/<shortCode> links remain unchanged.
ALTER TABLE "QRCode" ADD COLUMN "slug" VARCHAR(80);
CREATE UNIQUE INDEX "QRCode_slug_key" ON "QRCode"("slug");

-- Retain retired handles permanently so printed vanity QR codes can redirect to
-- the current canonical slug (or back to /r/<shortCode> if no handle is active).
CREATE TABLE "QRCodeSlugHistory" (
    "id" TEXT NOT NULL,
    "slug" VARCHAR(80) NOT NULL,
    "qrCodeId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "QRCodeSlugHistory_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "QRCodeSlugHistory_slug_key" ON "QRCodeSlugHistory"("slug");
CREATE INDEX "QRCodeSlugHistory_qrCodeId_createdAt_idx" ON "QRCodeSlugHistory"("qrCodeId", "createdAt");
ALTER TABLE "QRCodeSlugHistory"
    ADD CONSTRAINT "QRCodeSlugHistory_qrCodeId_fkey"
    FOREIGN KEY ("qrCodeId") REFERENCES "QRCode"("id") ON DELETE CASCADE ON UPDATE CASCADE;
