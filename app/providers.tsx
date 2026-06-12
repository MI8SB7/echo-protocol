"use client";

import { AptosWalletAdapterProvider } from "@aptos-labs/wallet-adapter-react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ShelbyClientProvider } from "@shelby-protocol/react";
import { shelbyClient } from "@/lib/shelby";
import { ReactNode } from "react";
import { EncryptionProvider } from "@/providers/EncryptionProvider";

const queryClient = new QueryClient();

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <AptosWalletAdapterProvider autoConnect={true}>
        <EncryptionProvider>
          <ShelbyClientProvider client={shelbyClient}>
            {children}
          </ShelbyClientProvider>
        </EncryptionProvider>
      </AptosWalletAdapterProvider>
    </QueryClientProvider>
  );
}
