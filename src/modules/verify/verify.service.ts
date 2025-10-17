import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NonceService } from '../nonce/nonce.service';

import type { Hex, ByteArray, Signature, Address } from 'viem';
import type { AdvancedVerificationResult } from './utils/verifyMessage';
import { verifyAdvancedSignature } from './utils/verifyMessage';
import { recoverMessageAddress } from 'viem';

@Injectable()
export class VerifyService {
  constructor(
    private readonly nonceService: NonceService,
    private readonly configService: ConfigService,
  ) {}
  /**
   * Verify signature and update nonce
   * @param message - Message that was signed
   * @param signature - Message signature
   * @returns Verification result with signer
   */
  async verifySignature(
    message: string,
    signature: Hex | ByteArray | Signature,
  ): Promise<AdvancedVerificationResult & { newNonce?: string }> {
    const recoveredAddress = await recoverMessageAddress({
      message,
      signature,
    });
    const sanitisedRecoveredAddress = recoveredAddress.toLowerCase() as Address;

    const currentNonce = await this.nonceService.getOrCreateNonce(
      sanitisedRecoveredAddress,
    );
    const nonceValidator = (nonce: string) => {
      console.log('Debug NONCE', {
        currentNonce,
        nonce,
        recoveredAddress,
      });
      return nonce === currentNonce;
    };

    const expectedDomain = this.configService.get<string>('EXPECTED_DOMAIN');
    const expectedChainId = this.configService.get<number>('EXPECTED_CHAIN_ID');
    const expectedUri = this.configService.get<string>('EXPECTED_URI');

    if (!expectedDomain || !expectedChainId || !expectedUri) {
      throw new Error('Expected domain, chainId or uri is not set');
    }

    const validationResult = await verifyAdvancedSignature({
      message,
      signature,
      options: {
        nonceValidator,
        expectedDomain,
        expectedChainId,
        expectedUri,
      },
    });

    if (validationResult.isValid) {
      const newNonce = await this.nonceService.updateNonce(
        sanitisedRecoveredAddress,
      );
      return { ...validationResult, newNonce };
    } else {
      return validationResult;
    }
  }
}
