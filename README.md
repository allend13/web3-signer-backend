# Web3 Message Signing Backend

A NestJS backend application for Web3 message signing and verification. Provides APIs for nonce generation and message verification for Web3 authentication flows.

## Tech Stack

- **Framework**: NestJS (Node.js)
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Package Manager**: pnpm
- **Web3 Library**: viem
- **Containerization**: Docker & Docker Compose

## Development Setup

### Prerequisites

- Node.js 18+
- pnpm
- Docker & Docker Compose

### Environment Variables

Create a `.env` file in the root directory based on `.env.example`:

```env
#NEST CONFIGURATION
PORT=3001

# Database Configuration
DATABASE_URL="postgresql://dev_user:dev_password@localhost:5432/web3_db_dev?schema=public"

# Web3 Signature Verification Configuration
EXPECTED_DOMAIN=localhost:3000
EXPECTED_CHAIN_ID=11155111
EXPECTED_URI=https://localhost:3000
```

### Development Run

1. **Start PostgreSQL database:**
```bash
docker-compose up -d
```

2. **Install dependencies:**
```bash
pnpm install
```

3. **Generate Prisma client:**
```bash
pnpm prisma generate
```

4. **Run database migrations:**
```bash
pnpm prisma migrate dev
```

5. **Start the application:**
```bash
pnpm run start:dev
```

The application will be available at `http://localhost:3001`

## Production Setup with Docker

### Quick Start

1. **Start full stack (PostgreSQL + NestJS):**
```bash
docker-compose -f docker-compose.full.yml up -d
```

2. **Run database migrations:**
```bash
docker exec -it web3-nestjs-app sh
npx prisma migrate deploy
```

3. **Check application health:**
```bash
curl http://localhost:3001/health
```

### Available Services

- **NestJS Application**: http://localhost:3001
- **PostgreSQL Database**: localhost:5432
- **Health Check**: http://localhost:3001/health

### Docker Commands

```bash
# View logs
docker-compose -f docker-compose.full.yml logs -f

# Stop services
docker-compose -f docker-compose.full.yml down

# Rebuild application
docker-compose -f docker-compose.full.yml build app
```

## API Endpoints

- `GET /health` - Health check
- `POST /nonce` - Generate nonce for wallet
- `POST /verify` - Verify signed message
