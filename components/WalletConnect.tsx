"use client";

import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { Wallet, Copy, LogOut, ChevronDown, Loader2 } from "lucide-react";
import { useState, useRef, useEffect } from "react";

export default function WalletConnect() {
  const { account, connected, connect, disconnect, wallets, isLoading } = useWallet();
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleConnect = async (walletName: any) => {
    try {
      await connect(walletName);
      setIsOpen(false);
    } catch (error) {
      console.error("Failed to connect wallet", error);
    }
  };

  const handleCopy = () => {
    if (account?.address) {
      navigator.clipboard.writeText(account.address.toString());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isLoading) {
    return (
      <button disabled className="bg-shelby-card text-shelby-muted px-4 py-2 rounded-xl border border-shelby-border text-sm font-medium shadow-sm flex items-center gap-2">
        <Loader2 className="w-4 h-4 animate-spin" />
        Connecting...
      </button>
    );
  }

  if (connected && account) {
    const address = account.address.toString();
    const shortAddress = `${address.slice(0, 6)}...${address.slice(-4)}`;

    return (
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="bg-shelby-card hover:bg-shelby-card/80 text-shelby-text px-4 py-2 rounded-xl border border-shelby-border text-sm font-medium shadow-sm flex items-center gap-2 transition-all"
        >
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          {shortAddress}
          <ChevronDown className={`w-4 h-4 text-shelby-muted transition-transform ${isOpen ? "rotate-180" : ""}`} />
        </button>

        {isOpen && (
          <div className="absolute top-full right-0 mt-2 w-48 bg-shelby-card border border-shelby-border rounded-xl shadow-xl overflow-hidden z-50">
            <div className="p-1">
              <button
                onClick={handleCopy}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-shelby-text hover:bg-shelby-bg rounded-lg transition-colors"
              >
                <Copy className="w-4 h-4 text-shelby-muted" />
                {copied ? "Copied!" : "Copy Address"}
              </button>
              <button
                onClick={() => { disconnect(); setIsOpen(false); }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Disconnect
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Filter out any AptosConnect/Google logins explicitly if they bypassed the provider config
  const validWallets = wallets?.filter(w => w.name !== "Continue with Google" && w.name !== "Aptos Connect") || [];
  const installedWallets = validWallets.filter(w => w.readyState === "Installed");
  const uninstalledWallets = validWallets.filter(w => w.readyState !== "Installed");

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-shelby-primary hover:bg-shelby-accent text-white px-5 py-2.5 rounded-xl font-semibold transition-all flex items-center gap-2 shadow-lg shadow-shelby-primary/20 hover:shadow-shelby-primary/40 hover:-translate-y-0.5 text-sm"
      >
        <Wallet className="w-4 h-4" />
        Connect Wallet
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-72 bg-shelby-card border border-shelby-border rounded-2xl shadow-xl overflow-hidden z-50">
          <div className="p-4 border-b border-shelby-border bg-shelby-bg/50">
            <h3 className="font-semibold text-shelby-text">Connect Wallet</h3>
            <p className="text-xs text-shelby-muted mt-1">Select an Aptos wallet to continue</p>
          </div>
          
          <div className="p-2 max-h-[300px] overflow-y-auto custom-scrollbar">
            {installedWallets.length > 0 ? (
              <div className="mb-2">
                <div className="px-2 py-1 text-xs font-semibold text-shelby-muted uppercase tracking-wider">Installed</div>
                {installedWallets.map((wallet) => (
                  <button
                    key={wallet.name}
                    onClick={() => handleConnect(wallet.name)}
                    className="flex items-center gap-3 w-full p-2.5 hover:bg-shelby-bg rounded-xl transition-colors text-left group"
                  >
                    <img src={wallet.icon} alt={wallet.name} className="w-7 h-7 rounded-lg bg-shelby-bg border border-shelby-border group-hover:border-shelby-primary/50 transition-colors" />
                    <span className="font-medium text-shelby-text">{wallet.name}</span>
                  </button>
                ))}
              </div>
            ) : null}

            {uninstalledWallets.length > 0 ? (
              <div>
                <div className="px-2 py-1 text-xs font-semibold text-shelby-muted uppercase tracking-wider mt-2">Available</div>
                {uninstalledWallets.map((wallet) => (
                  <a
                    key={wallet.name}
                    href={wallet.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between w-full p-2.5 hover:bg-shelby-bg rounded-xl transition-colors text-left group"
                  >
                    <div className="flex items-center gap-3">
                      <img src={wallet.icon} alt={wallet.name} className="w-7 h-7 rounded-lg bg-shelby-bg border border-shelby-border grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all" />
                      <span className="font-medium text-shelby-muted group-hover:text-shelby-text">{wallet.name}</span>
                    </div>
                    <span className="text-xs text-shelby-primary bg-shelby-primary/10 px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity">Install</span>
                  </a>
                ))}
              </div>
            ) : null}
            
            {validWallets.length === 0 && (
              <div className="p-4 text-center text-sm text-shelby-muted">
                No Aptos wallets found.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
