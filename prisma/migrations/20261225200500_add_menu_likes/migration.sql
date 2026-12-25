CREATE TABLE "MenuLike" (
  "id" TEXT NOT NULL,
  "organizationId" TEXT NOT NULL,
  "qrCodeId" TEXT NOT NULL,
  "itemKey" VARCHAR(512) NOT NULL,
  "visitorToken" VARCHAR(128) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "MenuLike_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "MenuLike_qrCodeId_itemKey_visitorToken_key" ON "MenuLike"("qrCodeId", "itemKey", "visitorToken");
CREATE INDEX "MenuLike_organizationId_qrCodeId_itemKey_idx" ON "MenuLike"("organizationId", "qrCodeId", "itemKey");
CREATE INDEX "MenuLike_qrCodeId_createdAt_idx" ON "MenuLike"("qrCodeId", "createdAt");
ALTER TABLE "MenuLike" ADD CONSTRAINT "MenuLike_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "MenuLike" ADD CONSTRAINT "MenuLike_qrCodeId_organizationId_fkey" FOREIGN KEY ("qrCodeId", "organizationId") REFERENCES "QRCode"("id", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;
