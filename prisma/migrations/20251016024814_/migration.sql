-- CreateTable
CREATE TABLE "WalletNonce" (
    "id" SERIAL NOT NULL,
    "walletAddress" TEXT NOT NULL,
    "nonce" VARCHAR(128) NOT NULL,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WalletNonce_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "WalletNonce_walletAddress_key" ON "WalletNonce"("walletAddress");
