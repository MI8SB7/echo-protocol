import { useState, useEffect } from "react";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { useUploadBlobs } from "@shelby-protocol/react";
import { fetchProfile } from "@/lib/shelby";
import { ProfileV1 } from "@/types/schema";
import { getProfileView, buildRegisterProfilePayload, aptosClient } from "@/lib/aptos";
import { useEncryption } from "@/providers/EncryptionProvider";

export function useProfile() {
  const wallet = useWallet();
  const { isUnlocked, publicKeyBase64, unlock } = useEncryption();
  
  const [profile, setProfile] = useState<ProfileV1 | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const uploadBlobs = useUploadBlobs({
    onSuccess: () => console.log('Profile blob saved securely.'),
    onError: (err) => console.error('Failed to save profile blob:', err),
  });

  // Load profile on wallet connect using Aptos Contract
  useEffect(() => {
    async function load() {
      if (!wallet.account) return;
      setIsLoading(true);
      try {
        const aptosProfile = await getProfileView(wallet.account.address.toString());
        if (aptosProfile) {
          // If the profile exists in the smart contract, fetch the actual metadata blob from Shelby
          const p = await fetchProfile(wallet.account.address.toString());
          if (p) {
             setProfile(p as ProfileV1);
          } else {
             // Fallback to contract info if blob is not ready/cached
             setProfile({
                version: 1,
                username: aptosProfile.username,
                bio: "",
                public_key: aptosProfile.publicKey,
                created_at: Date.now(),
                updated_at: Date.now()
             });
          }
        }
      } catch (err) {
        console.error("No profile found", err);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [wallet.account]);

  const createProfile = async (username: string, bio: string) => {
    if (!wallet.account || !wallet.signAndSubmitTransaction) throw new Error("Wallet not connected");
    
    let activePublicKey = publicKeyBase64;
    
    if (!isUnlocked || !activePublicKey) {
      const unlocked = await unlock();
      if (!unlocked) throw new Error("Encryption key required");
      // Wait for React state to update if needed, but we can't reliably get the new key synchronously here
      // if `unlock` just set it in context. We might need a small refactor: 
      // Actually `unlock` in context could return the public key if we change it, or we expect the user 
      // to unlock before calling createProfile. The UI should force unlock first.
      throw new Error("Please unlock encryption keys first.");
    }

    const newProfile: ProfileV1 = {
      version: 1,
      username,
      bio,
      public_key: activePublicKey,
      created_at: Date.now(),
      updated_at: Date.now(),
    };

    const encoder = new TextEncoder();
    
    // 1. Upload Blob to Shelby
    const res = await uploadBlobs.mutateAsync({
      signer: wallet as any,
      blobs: [
        {
          blobName: "profiles/profile.json",
          blobData: encoder.encode(JSON.stringify(newProfile)),
        }
      ],
      expirationMicros: Date.now() * 1000 + 31536000000000,
    });
    
    // We assume the returned blob reference or we just hardcode the reference format for now
    const blobId = "shelby://profiles/profile.json";

    // 2. Submit Transaction to Aptos Registry
    const payload = buildRegisterProfilePayload(username, activePublicKey, blobId);
    try {
      const tx = await wallet.signAndSubmitTransaction(payload);
      await aptosClient.waitForTransaction({ transactionHash: tx.hash });
    } catch (error) {
      console.error("Aptos Registry tx failed:", error);
      throw error;
    }

    setProfile(newProfile);
  };

  return {
    profile,
    isLoading,
    createProfile,
    uploading: uploadBlobs.isPending,
  };
}
