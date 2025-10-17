# 🔐 Web3 Nonce Service API Documentation

Authentication service through message signing by user (wallet) for Web3 applications.

## 🚀 Quick Start

1. **Install dependencies:**
   ```bash
   pnpm install
   ```

2. **Start PostgreSQL:**
   ```bash
   docker-compose up -d
   ```

3. **Run Prisma migrations:**
   ```bash
   npx prisma migrate dev --name init
   npx prisma generate
   ```

4. **Start the application:**
   ```bash
   pnpm run start:dev
   ```

## 📡 API Endpoints

### 1. GET /api/nonce

Get (or create) nonce for the specified wallet.

**Parameters:**
- `wallet` (query) - Wallet address (required)

**Example request:**
```bash
GET /api/nonce?wallet=0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6
```

**Success response (200):**
```json
{
  "success": true,
  "data": {
    "wallet": "0x742d35cc6634c0532925a3b8d4c9db96c4b4d8b6",
    "nonce": "12f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c"
  },
  "error": null
}
```

**Errors:**
- `400` - Missing wallet parameter or invalid address format
- `500` - Internal server error

---

### 2. POST /api/verify-signature

Verify signature, confirm wallet ownership and update nonce.

**Request body:**
```json
{
  "message": "Login nonce: 12f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c",
  "signature": "0xabc123def456..."
}
```

**Success response (200):**
```json
{
  "success": true,
  "data": {
    "signer": "0x742d35cc6634c0532925a3b8d4c9db96c4b4d8b6",
    "message": "Login nonce: 12f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c",
    "newNonce": "a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e"
  },
  "error": null
}
```

**Validation error (200):**
```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "VERIFICATION_FAILED",
    "message": "Invalid signature"
  }
}
```

**Errors:**
- `400` - Missing message, signature or address parameters, or invalid message/address format
- `500` - Internal server error

---

## 🔧 Configuration

### Environment Variables (.env)

```env
# Database Configuration
DATABASE_URL="postgresql://user:password@localhost:5432/web3_db_dev?schema=public"

# Application Configuration
NODE_ENV=development
PORT=3000

# Web3 Signature Verification Configuration
EXPECTED_DOMAIN=localhost:3000
EXPECTED_CHAIN_ID=11155111
EXPECTED_URI=https://localhost:3000
```

### Database

`WalletNonce` model:
- `id` - Unique identifier
- `walletAddress` - Wallet address (unique)
- `nonce` - Random string for signing
- `updatedAt` - Last update timestamp

---

## 🔒 Security

1. **Nonce generation:** Uses `crypto.randomBytes(16).toString('hex')` for cryptographically secure generation
2. **Signature verification:** Uses `viem` library for Ethereum signature verification
3. **Validation:** All input data is validated for correct format
4. **Nonce update:** After successful signature verification, nonce is updated to prevent reuse


