import {
  Controller,
  Post,
  Body,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { VerifyService } from './verify.service';
import type { Hex, ByteArray, Signature } from 'viem';

interface VerifySignatureDto {
  message: string;
  signature: Hex | ByteArray | Signature;
}

@Controller('api/verify-signature')
export class VerifyController {
  constructor(private readonly verifyService: VerifyService) {}

  /**
   * POST /api/verify-signature
   * Verify signature, confirm wallet ownership and update nonce
   */
  @Post()
  async verifySignature(@Body() body: VerifySignatureDto) {
    const { message, signature } = body;

    // Check if message, signature and address are provided
    if (!message || !signature) {
      throw new HttpException(
        { error: 'Missing message, signature or address parameter' },
        HttpStatus.BAD_REQUEST,
      );
    }

    try {
      const result = await this.verifyService.verifySignature(
        message,
        signature,
      );

      if (!result.isValid) {
        return {
          success: false,
          data: null,
          error: {
            code: 'VERIFICATION_FAILED',
            message: result.error,
          },
        };
      }

      return {
        success: true,
        data: {
          signer: result.signer,
          message: result.parsedPayload?.userMessage,
          newNonce: result.parsedPayload?.nonce,
        },
        error: null,
      };
    } catch (error) {
      console.error('Error verifying signature:', error);
      throw new HttpException(
        { error: 'Internal server error' },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
