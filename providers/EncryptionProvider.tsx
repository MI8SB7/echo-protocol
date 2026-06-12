"use client";

import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from "react";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { DERIVATION_MESSAGE, deriveKeyPairFromSignature } from "@/lib/encryption";
import util from "tweetnacl-util";

interface EncryptionContextState {
  isUnlocked: boolean;
  publicKeyBase64: string | null;
  secretKey: Uint8Array | null;
  unlock: () => Promise<boolean>;
  lock: () => void;
}

const EncryptionContext = createContext<EncryptionContextState | undefined>(undefined);

export function EncryptionProvider({ children }: { children: ReactNode }) {
  const { account, signMessage } = useWallet();
  const [publicKeyBase64, setPublicKeyBase64] = useState<string | null>(null);
  const [secretKey, setSecretKey] = useState<Uint8Array | null>(null);

  // Auto-lock when account changes or disconnects
  useEffect(() => {
    lock();
  }, [account?.address]);

  const lock = useCallback(() => {
    setPublicKeyBase64(null);
    setSecretKey(null);
  }, []);

  const unlock = useCallback(async (): Promise<boolean> => {
    if (!account || !signMessage) return false;
    try {
      const response = await signMessage({
        message: DERIVATION_MESSAGE,
        nonce: "echo_v1",
      });
      
      let sigBytes: Uint8Array;
      if (typeof response.signature === "string") {
        sigBytes = new Uint8Array(Buffer.from((response.signature as string).replace("0x", ""), "hex"));
      } else {
        sigBytes = (response.signature as any).toUint8Array();
      }

      const keyPair = deriveKeyPairFromSignature(sigBytes);
      setSecretKey(keyPair.secretKey);
      setPublicKeyBase64(util.encodeBase64(keyPair.publicKey));
      return true;
    } catch (error) {
      console.error("Failed to derive session keys", error);
      return false;
    }
  }, [account, signMessage]);

  const isUnlocked = secretKey !== null && publicKeyBase64 !== null;

  return (
    <EncryptionContext.Provider value={{ isUnlocked, publicKeyBase64, secretKey, unlock, lock }}>
      {children}
    </EncryptionContext.Provider>
  );
}

export function useEncryption() {
  const context = useContext(EncryptionContext);
  if (context === undefined) {
    throw new Error("useEncryption must be used within an EncryptionProvider");
  }
  return context;
}
