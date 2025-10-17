import {
  Controller,
  Get,
  Query,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { NonceService } from './nonce.service';
import { isAddress } from 'viem';
import type { Address } from 'viem';

@Controller('api/nonce')
export class NonceController {
  constructor(private readonly nonceService: NonceService) {}

  /**
   * GET /api/nonce?wallet=0x...
   * Get (or create) nonce for the specified wallet
   */
  @Get()
  async getNonce(@Query('wallet') wallet: Address) {
    // Check if wallet parameter is provided
    if (!wallet) {
      throw new HttpException(
        { error: 'Missing wallet parameter' },
        HttpStatus.BAD_REQUEST,
      );
    }

    // Validate wallet address format
    if (!isAddress(wallet)) {
      throw new HttpException(
        { error: 'Invalid wallet address format' },
        HttpStatus.BAD_REQUEST,
      );
    }

    try {
      const nonce = await this.nonceService.getOrCreateNonce(
        wallet.toLowerCase() as Address,
      );

      return {
        success: true,
        data: {
          wallet: wallet.toLowerCase(),
          nonce,
        },
        error: null,
      };
    } catch (error) {
      console.error('Error getting nonce:', error);
      throw new HttpException(
        { error: 'Internal server error' },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
