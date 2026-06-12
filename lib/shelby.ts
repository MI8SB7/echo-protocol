import { ShelbyClient } from "@shelby-protocol/sdk/browser";
import { Account, Network } from "@aptos-labs/ts-sdk";

export const shelbyClient = new ShelbyClient({
  network: Network.TESTNET,
});

const DEFAULT_EXPIRATION = Date.now() * 1000 + 31536000000000; // 1 year from now in micros

/**
 * Utility to convert Shelby's ReadableStream into text
 */
async function streamToText(stream: ReadableStream): Promise<string> {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let totalLength = 0;
  
  while(true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      totalLength += value.length;
    }
  }
  
  const merged = new Uint8Array(totalLength);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.length;
  }
  
  return new TextDecoder().decode(merged);
}

// ---------------------------------------------------------
// Profile Helpers
// ---------------------------------------------------------

export async function uploadProfile(signer: Account, profileData: any) {
  const blobName = `profiles/profile.json`;
  const encoder = new TextEncoder();
  const blobData = encoder.encode(JSON.stringify(profileData));

  await shelbyClient.upload({
    blobData,
    signer,
    blobName,
    expirationMicros: DEFAULT_EXPIRATION,
  });
  
  return blobName;
}

export async function fetchProfile(accountAddress: string) {
  const blob = await shelbyClient.download({
    account: accountAddress,
    blobName: "profiles/profile.json",
  });
  const text = await streamToText(blob.readable);
  return JSON.parse(text);
}

// ---------------------------------------------------------
// Media Helpers
// ---------------------------------------------------------

export async function uploadPhoto(signer: Account, photoBytes: Uint8Array, filename: string) {
  const blobName = `photos/${Date.now()}_${filename}`;
  
  await shelbyClient.upload({
    blobData: photoBytes,
    signer,
    blobName,
    expirationMicros: DEFAULT_EXPIRATION,
  });
  
  return blobName;
}

// ---------------------------------------------------------
// Messaging Helpers
// ---------------------------------------------------------

export async function uploadEncryptedMessage(signer: Account, encryptedData: string) {
  const blobName = `messages/${crypto.randomUUID()}.json`;
  const encoder = new TextEncoder();
  const blobData = encoder.encode(encryptedData);
  
  await shelbyClient.upload({
    blobData,
    signer,
    blobName,
    expirationMicros: DEFAULT_EXPIRATION,
  });
  
  return blobName;
}

export async function fetchEncryptedMessage(senderAccount: string, blobName: string) {
  const blob = await shelbyClient.download({
    account: senderAccount,
    blobName,
  });
  return await streamToText(blob.readable);
}

// ---------------------------------------------------------
// Capsule Helpers
// ---------------------------------------------------------

export async function uploadCapsuleMeta(signer: Account, capsuleId: string, metaData: any) {
  const blobName = `capsules/${capsuleId}/meta.json`;
  const encoder = new TextEncoder();
  const blobData = encoder.encode(JSON.stringify(metaData));
  
  await shelbyClient.upload({
    blobData,
    signer,
    blobName,
    expirationMicros: DEFAULT_EXPIRATION,
  });
  return blobName;
}

export async function uploadCapsuleEntry(signer: Account, capsuleId: string, entryId: string, entryData: any) {
  const blobName = `capsules/${capsuleId}/entries/${entryId}.json`;
  const encoder = new TextEncoder();
  const blobData = encoder.encode(JSON.stringify(entryData));
  
  await shelbyClient.upload({
    blobData,
    signer,
    blobName,
    expirationMicros: DEFAULT_EXPIRATION,
  });
  return blobName;
}
