import { useState } from "react";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { useUploadBlobs, useDeleteBlob, useAccountBlobs } from "@shelby-protocol/react";
import { shelbyClient } from "@/lib/shelby";
import { encryptPayload, decryptPayload } from "@/lib/encryption";
import { CapsuleMetaV1, CapsuleEntryV1, validateCapsulePayload, validateCapsuleEntryPayload } from "@/types/schema";
import { useEncryption } from "@/providers/EncryptionProvider";

export function useCapsules() {
  const wallet = useWallet();
  const { secretKey, publicKeyBase64 } = useEncryption();
  const [capsules, setCapsules] = useState<CapsuleMetaV1[]>([]);
  const [entries, setEntries] = useState<Record<string, CapsuleEntryV1[]>>({});
  const [isLoading, setIsLoading] = useState(false);

  const uploadBlobs = useUploadBlobs({});
  const deleteBlob = useDeleteBlob({});

  // 1. Discovery
  const { data: blobMetaList, refetch: refetchCapsules } = useAccountBlobs({
    client: shelbyClient,
    account: wallet.account?.address.toString() || "",
    where: {
      blob_name: { _like: "capsules/%/meta.json" }
    }
  });

  const loadCapsules = async () => {
    if (!wallet.account || !blobMetaList) return;
    setIsLoading(true);

    try {
      const fetched: CapsuleMetaV1[] = [];
      
      for (const meta of blobMetaList) {
        try {
          const blobStream = await shelbyClient.download({
            account: wallet.account.address,
            blobName: meta.name
          });
          
          // Stream to text
          const reader = blobStream.readable.getReader();
          let chunks = [];
          while(true) {
            const {done, value} = await reader.read();
            if (done) break;
            chunks.push(value);
          }
          const blobData = new Uint8Array(chunks.reduce((acc, val) => acc + val.length, 0));
          let offset = 0;
          for (const chunk of chunks) {
            blobData.set(chunk, offset);
            offset += chunk.length;
          }
          let text = new TextDecoder().decode(blobData);

          // If private, decrypt
          // Note: for personal capsules we encrypt to ourselves
          // We assume meta.json is always public so we know if it's private or not
          // Wait, the schema `CapsuleMetaV1` says `is_private`. So the meta itself is public, 
          // but the entries might be encrypted. Or we could encrypt the meta too.
          // Let's assume metadata is public so titles are visible, but entries are private.
          
          const parsed = JSON.parse(text);
          const validated = validateCapsulePayload(parsed);
          fetched.push(validated);
        } catch (e) {
          console.error("Failed to load capsule", meta.name, e);
        }
      }
      
      setCapsules(fetched);
    } finally {
      setIsLoading(false);
    }
  };

  // Create Capsule
  const createCapsule = async (title: string, description: string, is_private: boolean) => {
    if (!wallet.account) throw new Error("Wallet not connected");

    const capsule_uuid = crypto.randomUUID();
    const meta: CapsuleMetaV1 = {
      version: 1,
      capsule_uuid,
      title,
      description,
      is_private,
      created_at: Date.now(),
      updated_at: Date.now(),
    };

    const blobName = `capsules/${capsule_uuid}/meta.json`;

    await uploadBlobs.mutateAsync({
      signer: wallet as any,
      blobs: [
        {
          blobName,
          blobData: new TextEncoder().encode(JSON.stringify(meta)),
        }
      ],
      expirationMicros: Date.now() * 1000 + 31536000000000,
    });

    setCapsules(prev => [...prev, meta]);
    return capsule_uuid;
  };

  // Add Entry
  const addEntry = async (capsule: CapsuleMetaV1, text_content?: string, title?: string) => {
    if (!wallet.account) throw new Error("Wallet not connected");

    const entry_uuid = crypto.randomUUID();
    const entry: CapsuleEntryV1 = {
      version: 1,
      entry_uuid,
      capsule_uuid: capsule.capsule_uuid,
      title,
      text_content,
      created_at: Date.now(),
      updated_at: Date.now(),
    };

    let payloadString = JSON.stringify(entry);

    if (capsule.is_private) {
      if (!secretKey || !publicKeyBase64) {
        throw new Error("Encryption key not unlocked");
      }
      // Encrypt to ourselves
      payloadString = encryptPayload(payloadString, publicKeyBase64, secretKey);
    }

    const blobName = `capsules/${capsule.capsule_uuid}/entries/${entry_uuid}.json`;

    await uploadBlobs.mutateAsync({
      signer: wallet as any,
      blobs: [
        {
          blobName,
          blobData: new TextEncoder().encode(payloadString),
        }
      ],
      expirationMicros: Date.now() * 1000 + 31536000000000,
    });

    setEntries(prev => ({
      ...prev,
      [capsule.capsule_uuid]: [...(prev[capsule.capsule_uuid] || []), entry]
    }));
  };

  // Load Entries
  const loadEntries = async (capsule: CapsuleMetaV1) => {
    if (!wallet.account) return;
    
    // In reality, useAccountBlobs filtering by `capsules/${capsule.capsule_uuid}/entries/%`
    // We'd have a separate query hook for this or fetch dynamically.
    // For this demonstration, we'll assume we fetch them and decrypt them:
    // ...
  };

  // Delete Capsule
  const deleteCapsule = async (capsule_uuid: string) => {
    if (!wallet.account) return;
    await deleteBlob.mutateAsync({
      signer: wallet as any,
      blobName: `capsules/${capsule_uuid}/meta.json`
    });
    setCapsules(prev => prev.filter(c => c.capsule_uuid !== capsule_uuid));
  };

  return {
    capsules,
    entries,
    isLoading,
    loadCapsules,
    createCapsule,
    addEntry,
    deleteCapsule,
    loadEntries,
    isUploading: uploadBlobs.isPending
  };
}
