-- CreateTable
CREATE TABLE "CreditRedemption" (
    "id" TEXT NOT NULL,
    "shopDomain" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "redemptionKey" TEXT NOT NULL,
    "redeemPoints" DOUBLE PRECISION NOT NULL,
    "creditAmount" DOUBLE PRECISION NOT NULL,
    "currencyCode" TEXT,
    "transactionId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CreditRedemption_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CreditRedemption_shopDomain_idx" ON "CreditRedemption"("shopDomain");

-- CreateIndex
CREATE INDEX "CreditRedemption_customerId_idx" ON "CreditRedemption"("customerId");

-- CreateIndex
CREATE UNIQUE INDEX "CreditRedemption_shopDomain_redemptionKey_key" ON "CreditRedemption"("shopDomain", "redemptionKey");
