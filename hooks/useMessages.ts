import { useState, useEffect } from "react";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { useUploadBlobs } from "@shelby-protocol/react";
import { shelbyClient } from "@/lib/shelby";
import { encryptPayload, decryptPayload } from "@/lib/encryption";
import { validateMessagePayload, MessageV1 } from "@/types/schema";
import { fetchInboxEvents, buildSendMessagePayload, aptosClient, getProfileView } from "@/lib/aptos";
import util from "tweetnacl-util";
import { useEncryption } from "@/providers/EncryptionProvider";

// Keep a simple module-level cache for replay protection in this session.
const processedMessagesCache = new Set<string>();

export function useMessages() {
  const wallet = useWallet();
  const { secretKey } = useEncryption();
  const [messages, setMessages] = useState<MessageV1[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const uploadBlobs = useUploadBlobs({
    onSuccess: () => console.log('Message blob uploaded successfully.'),
    onError: (err) => console.error('Failed to upload message blob:', err),
  });

  const sendMessage = async (
    recipientAddress: string,
    recipientPublicKeyBase64: string,
    textContent: string
  ) => {
    if (!wallet.account || !wallet.signAndSubmitTransaction) throw new Error("Wallet not connected");
    if (!secretKey) throw new Error("Encryption key not unlocked");

    const messagePayload = {
      version: 1,
      message_uuid: crypto.randomUUID(),
      sender: wallet.account.address.toString(),
      recipient: recipientAddress,
      text_content: textContent,
      created_at: Date.now(),
      updated_at: Date.now(),
    };

    // Encrypt the payload
    const encryptedBase64 = encryptPayload(
      JSON.stringify(messagePayload),
      recipientPublicKeyBase64,
      secretKey
    );

    const blobName = `messages/${messagePayload.message_uuid}.json`;
    const blobRef = `shelby://${blobName}`;

    // 1. Upload to Shelby
    await uploadBlobs.mutateAsync({
      signer: wallet as any,
      blobs: [
        {
          blobName,
          blobData: new TextEncoder().encode(encryptedBase64),
        }
      ],
      expirationMicros: Date.now() * 1000 + 31536000000000,
    });

    // 2. Emit Aptos Event via Messaging Contract
    const payload = buildSendMessagePayload(recipientAddress, blobRef);
    try {
      const tx = await wallet.signAndSubmitTransaction(payload);
      await aptosClient.waitForTransaction({ transactionHash: tx.hash });
    } catch (error) {
      console.error("Aptos Messaging tx failed:", error);
      throw error;
    }

    // Optimistically append to local state
    processedMessagesCache.add(messagePayload.message_uuid);
    setMessages(prev => [...prev, messagePayload as MessageV1]);
  };

  const loadInbox = async (contractAddress: string) => {
    if (!wallet.account) return;
    if (!secretKey) return; // Silent return if locked
    
    setIsLoading(true);

    try {
      // 1. Discover messages via Aptos Events on the user's InboxEvents resource
      const events = await fetchInboxEvents(wallet.account.address.toString());
      const validMessages: MessageV1[] = [];

      // 2. Process each event
      for (const event of events) {
        const { sender, shelby_blob_ref } = event.data;

        try {
          // Look up sender's public key from the Registry
          const senderProfile = await getProfileView(sender);
          if (!senderProfile) continue;

          // Parse the shelby blob reference
          const blobName = shelby_blob_ref.replace("shelby://", "");

          // Download blob from the sender's account namespace
          const blobStream = await shelbyClient.download({
            account: sender,
            blobName: blobName
          });

          // Convert stream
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
          const encryptedText = new TextDecoder().decode(blobData);

          // Decrypt
          const decryptedJson = decryptPayload(
            encryptedText,
            senderProfile.publicKey, 
            secretKey
          );

          // Zod Validation
          const parsedMessage = JSON.parse(decryptedJson);
          const message = validateMessagePayload(parsedMessage);

          // Replay Protection
          if (!processedMessagesCache.has(message.message_uuid)) {
            processedMessagesCache.add(message.message_uuid);
            validMessages.push(message);
          }

        } catch (e) {
          console.error("Failed to process message blob:", shelby_blob_ref, e);
        }
      }

      setMessages(prev => [...prev, ...validMessages]);
    } catch (error) {
      console.error("Error loading inbox:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    messages,
    isLoading,
    sendMessage,
    loadInbox,
    isUploading: uploadBlobs.isPending,
  };
}
