import nacl from "tweetnacl";
import util from "tweetnacl-util";

export const DERIVATION_MESSAGE = "Echo Protocol: Sign this message to unlock your secure chat.";

/**
 * Derives an X25519 KeyPair from a deterministic wallet signature.
 * 
 * @param signatureBytes The raw bytes of the signed message
 * @returns {nacl.BoxKeyPair}
 */
export function deriveKeyPairFromSignature(signatureBytes: Uint8Array): nacl.BoxKeyPair {
  // We use the first 32 bytes of the signature hash as the seed
  const hash = nacl.hash(signatureBytes);
  const seed = hash.slice(0, 32);
  return nacl.box.keyPair.fromSecretKey(seed);
}

/**
 * Encrypts a JSON string asymmetrically for a recipient.
 * 
 * @param payload JSON string
 * @param recipientPublicKeyBase64 Recipient's public key
 * @param senderSecretKey Sender's private key
 */
export function encryptPayload(payload: string, recipientPublicKeyBase64: string, senderSecretKey: Uint8Array): string {
  const nonce = nacl.randomBytes(nacl.box.nonceLength);
  const messageUint8 = util.decodeUTF8(payload);
  const recipientPublicKey = util.decodeBase64(recipientPublicKeyBase64);

  const encrypted = nacl.box(messageUint8, nonce, recipientPublicKey, senderSecretKey);
  
  // Pack nonce + ciphertext together
  const fullMessage = new Uint8Array(nonce.length + encrypted.length);
  fullMessage.set(nonce);
  fullMessage.set(encrypted, nonce.length);
  
  return util.encodeBase64(fullMessage);
}

/**
 * Decrypts a payload asymmetrically.
 * 
 * @param encryptedPayloadBase64 
 * @param senderPublicKeyBase64 
 * @param recipientSecretKey 
 */
export function decryptPayload(encryptedPayloadBase64: string, senderPublicKeyBase64: string, recipientSecretKey: Uint8Array): string {
  const messageWithNonce = util.decodeBase64(encryptedPayloadBase64);
  const nonce = messageWithNonce.slice(0, nacl.box.nonceLength);
  const ciphertext = messageWithNonce.slice(nacl.box.nonceLength);
  const senderPublicKey = util.decodeBase64(senderPublicKeyBase64);

  const decrypted = nacl.box.open(ciphertext, nonce, senderPublicKey, recipientSecretKey);
  
  if (!decrypted) {
    throw new Error("Decryption failed. Invalid key or tampered payload.");
  }
  
  return util.encodeUTF8(decrypted);
}
