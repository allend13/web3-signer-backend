import { Injectable } from '@nestjs/common';
import { randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import type { Address } from 'viem';

export function generateNonce(): string {
  return randomBytes(16).toString('hex');
}

@Injectable()
export class NonceService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Get or create nonce for the specified wallet
   * @param walletAddress - Wallet address
   * @returns nonce for signing
   */
  async getOrCreateNonce(walletAddress: Address): Promise<string> {
    const existing = await this.prisma.walletNonce.findUnique({
      where: { walletAddress },
    });

    if (existing) {
      return existing.nonce;
    }

    const nonce = generateNonce();

    await this.prisma.walletNonce.create({
      data: {
        walletAddress: walletAddress.toLowerCase(),
        nonce,
      },
    });

    return nonce;
  }

  /**
   * Update nonce for the specified wallet
   * @param walletAddress - Wallet address
   * @returns new nonce
   */
  async updateNonce(walletAddress: Address): Promise<string> {
    const newNonce = generateNonce();

    await this.prisma.walletNonce.update({
      where: { walletAddress },
      data: {
        nonce: newNonce,
        updatedAt: new Date(),
      },
    });

    return newNonce;
  }

  /**
   * Get nonce for the specified wallet without creating a new one
   * @param walletAddress - Wallet address
   * @returns nonce or null if not found
   */
  async getNonce(walletAddress: string): Promise<string | null> {
    const existing = await this.prisma.walletNonce.findUnique({
      where: { walletAddress },
    });

    return existing?.nonce || null;
  }
}
