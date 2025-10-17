import { match, P } from 'ts-pattern';
import { recoverMessageAddress, verifyMessage, isAddress } from 'viem';
import type { Address, ByteArray, Hex, Signature } from 'viem';

export type SignaturePayload = {
  address: Address;
  domain: string;
  chainId: number;
  uri: string;
  nonce: string;
  userMessage: string;
};

export type AdvancedVerificationOptions = {
  expectedDomain: string;
  expectedChainId: number;
  expectedUri: string;
  nonceValidator: (nonce: string) => boolean;
};

export type AdvancedVerificationResult = {
  isValid: boolean;
  signer?: string;
  error?: string;
  parsedPayload?: SignaturePayload;
};

/**
 * Validates and verifies a strictly structured EIP-712-like signed message using ts-pattern
 * Expects message to be a JSON string matching the exact expected schema.
 * Returns error if parsing fails or if the structure/content is invalid.
 *
 * @param message   - JSON-stringified structured message to verify
 * @param signature - signature string (0x-prefixed)
 * @param options   - expected domain, chainId, uri and nonce validator
 */
export async function verifyAdvancedSignature({
  message,
  signature,
  options,
}: {
  message: string;
  signature: Hex | ByteArray | Signature;
  options: AdvancedVerificationOptions;
}): Promise<AdvancedVerificationResult> {
  const { expectedDomain, expectedChainId, expectedUri, nonceValidator } =
    options;

  let payload: SignaturePayload;

  try {
    payload = JSON.parse(message) as SignaturePayload;
  } catch {
    return { isValid: false, error: 'Invalid JSON format for message' };
  }

  if (payload.chainId !== expectedChainId) {
    return {
      isValid: false,
      error: `Invalid chainId. ${expectedChainId} expected.`,
    };
  }

  const validationResult = match(payload)
    .with(
      {
        address: P.when(isAddress),
        domain: expectedDomain,
        chainId: expectedChainId,
        uri: expectedUri,
        nonce: P.string,
        userMessage: P.string,
      },
      () => ({ valid: true }),
    )
    .otherwise(() => ({ valid: false }));

  if (!validationResult.valid) {
    return {
      isValid: false,
      error: 'Message does not conform to expected schema or values',
    };
  }

  if (!nonceValidator(payload.nonce)) {
    return { isValid: false, error: 'Invalid or expired nonce' };
  }

  let recoveredAddress: Address;
  try {
    recoveredAddress = await recoverMessageAddress({ message, signature });
    const isValid = await verifyMessage({
      message,
      signature,
      address: recoveredAddress,
    });

    if (!isValid) {
      return { isValid: false, error: 'Invalid signature' };
    }
  } catch (err: any) {
    return {
      isValid: false,
      error: `Signature recovery failed: ${err.message}`,
    };
  }

  // Confirm recovered address matches declared address
  if (recoveredAddress.toLowerCase() !== payload.address.toLowerCase()) {
    return {
      isValid: false,
      error: 'Recovered address does not match address in payload',
      signer: recoveredAddress,
    };
  }

  return {
    isValid: true,
    signer: recoveredAddress,
    parsedPayload: payload,
  };
}
