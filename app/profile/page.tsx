"use client";

import { useProfile } from "@/hooks/useProfile";
import { useEncryption } from "@/providers/EncryptionProvider";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { useState } from "react";
import { UserCircle, Shield, KeyRound, Loader2, Copy, Check, Edit2 } from "lucide-react";
import WalletConnect from "@/components/WalletConnect";

export default function ProfilePage() {
  const { connected, account } = useWallet();
  const { profile, isLoading, createProfile, uploading } = useProfile();
  const { isUnlocked, unlock } = useEncryption();
  
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [copied, setCopied] = useState(false);

  if (!connected) {
    return (
      <div className="flex h-[calc(100vh-80px)] items-center justify-center p-6">
        <div className="bg-shelby-card border border-shelby-border rounded-2xl p-8 shadow-sm flex flex-col items-center text-center max-w-md w-full">
          <UserCircle className="w-16 h-16 text-shelby-muted mb-6" />
          <h1 className="text-2xl font-bold text-shelby-text mb-3">Connect Wallet</h1>
          <p className="text-shelby-muted mb-8">Please connect your Aptos wallet to view or create your Echo profile.</p>
          <WalletConnect />
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-80px)]">
        <Loader2 className="w-8 h-8 text-shelby-primary animate-spin" />
      </div>
    );
  }

  const handleCopyAddress = () => {
    if (account?.address) {
      navigator.clipboard.writeText(account.address.toString());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // View existing profile
  if (profile) {
    return (
      <div className="max-w-4xl mx-auto p-6 md:p-10 space-y-8">
        <div className="bg-shelby-card border border-shelby-border rounded-2xl shadow-lg shadow-black/20 overflow-hidden relative">
          
          {/* Header Banner */}
          <div className="h-40 bg-gradient-to-r from-shelby-border to-shelby-bg relative border-b border-shelby-border">
            <div className="absolute inset-0 bg-black/10" />
            <div className="absolute -bottom-12 left-8">
              <div className="w-24 h-24 rounded-2xl bg-shelby-card border-4 border-shelby-bg flex items-center justify-center shadow-xl">
                <UserCircle className="w-16 h-16 text-shelby-muted" />
              </div>
            </div>
            
            <div className="absolute top-4 right-4 flex gap-2">
              <button className="bg-shelby-card/80 hover:bg-shelby-card backdrop-blur-md text-shelby-text border border-shelby-border px-4 py-2 rounded-xl text-sm font-semibold transition-colors flex items-center gap-2 shadow-sm">
                <Edit2 className="w-4 h-4" /> Edit Profile
              </button>
            </div>
          </div>

          {/* Profile Details */}
          <div className="px-8 pt-16 pb-8">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold text-shelby-text mb-1">@{profile.username}</h1>
                <p className="text-shelby-muted mb-6 max-w-xl leading-relaxed">{profile.bio || "No bio provided."}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
              {/* Identity Info */}
              <div className="bg-shelby-bg border border-shelby-border rounded-xl p-5 shadow-sm space-y-4">
                <h3 className="text-sm font-semibold text-shelby-muted uppercase tracking-wider mb-2">Identity Details</h3>
                
                <div>
                  <label className="block text-xs font-medium text-shelby-muted mb-1 uppercase tracking-wider">Wallet Address</label>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 bg-shelby-card border border-shelby-border px-3 py-2 rounded-lg text-sm text-shelby-text truncate font-mono">
                      {account?.address.toString()}
                    </code>
                    <button onClick={handleCopyAddress} className="p-2.5 bg-shelby-card hover:bg-shelby-border border border-shelby-border rounded-lg text-shelby-muted hover:text-shelby-text transition-colors">
                      {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                   <label className="block text-xs font-medium text-shelby-muted mb-1 uppercase tracking-wider">Member Since</label>
                   <p className="text-sm text-shelby-text font-medium bg-shelby-card border border-shelby-border px-3 py-2 rounded-lg">
                     {new Date().toLocaleDateString()} {/* Placeholder for created_at if added to contract */}
                   </p>
                </div>
              </div>

              {/* Security Info */}
              <div className="bg-shelby-bg border border-shelby-border rounded-xl p-5 shadow-sm space-y-4">
                 <h3 className="text-sm font-semibold text-shelby-muted uppercase tracking-wider mb-2 flex items-center gap-2">
                   <Shield className="w-4 h-4" /> Security Status
                 </h3>
                 
                 <div className="space-y-3">
                   <div className="flex justify-between items-center p-3 bg-shelby-card border border-shelby-border rounded-lg">
                     <div className="flex items-center gap-2">
                       <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                       <span className="text-sm font-medium text-shelby-text">Public Key</span>
                     </div>
                     <span className="text-xs bg-green-500/10 text-green-500 border border-green-500/20 px-2 py-1 rounded-md font-bold">Published</span>
                   </div>

                   <div className="flex justify-between items-center p-3 bg-shelby-card border border-shelby-border rounded-lg">
                     <div className="flex items-center gap-2">
                       <KeyRound className={`w-4 h-4 ${isUnlocked ? 'text-green-500' : 'text-amber-500'}`} />
                       <span className="text-sm font-medium text-shelby-text">Session Keys</span>
                     </div>
                     <span className={`text-xs px-2 py-1 rounded-md font-bold border ${isUnlocked ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'}`}>
                       {isUnlocked ? 'Unlocked' : 'Locked'}
                     </span>
                   </div>
                 </div>

                 {!isUnlocked && (
                    <button
                      onClick={unlock}
                      className="w-full mt-4 bg-amber-500 hover:bg-amber-400 text-zinc-900 font-bold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2 text-sm shadow-sm"
                    >
                      <KeyRound className="w-4 h-4" />
                      Generate / Unlock Keys
                    </button>
                 )}
              </div>
            </div>

          </div>
        </div>
      </div>
    );
  }

  // Create new profile
  return (
    <div className="flex h-[calc(100vh-80px)] items-center justify-center p-6">
      <div className="bg-shelby-card border border-shelby-border rounded-2xl p-8 max-w-lg w-full shadow-lg shadow-black/20">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-shelby-bg border border-shelby-border rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
            <UserCircle className="w-8 h-8 text-shelby-primary" />
          </div>
          <h1 className="text-2xl font-bold text-shelby-text mb-2">Create Echo Profile</h1>
          <p className="text-sm text-shelby-muted">Establish your decentralized identity to begin sending encrypted messages.</p>
        </div>

        <div className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-shelby-muted mb-1.5 uppercase tracking-wider">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-shelby-bg border border-shelby-border rounded-xl px-4 py-3 text-shelby-text focus:outline-none focus:border-shelby-primary transition-colors shadow-sm"
              placeholder="e.g. satoshi"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-shelby-muted mb-1.5 uppercase tracking-wider">Bio (Optional)</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full bg-shelby-bg border border-shelby-border rounded-xl px-4 py-3 text-shelby-text focus:outline-none focus:border-shelby-primary transition-colors resize-none h-24 shadow-sm"
              placeholder="Tell us about yourself..."
            />
          </div>

          <button
            onClick={() => createProfile(username, bio)}
            disabled={!username || uploading}
            className="w-full bg-shelby-primary hover:bg-shelby-accent disabled:bg-shelby-border disabled:text-shelby-muted disabled:shadow-none text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-shelby-primary/20 flex justify-center items-center gap-2 mt-4"
          >
            {uploading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Securing Profile...
              </>
            ) : (
              "Create Profile & Generate Keys"
            )}
          </button>
          
          <p className="text-xs text-center text-shelby-muted/80 px-4">
            You will be prompted to sign a message to deterministically generate your X25519 encryption keys.
          </p>
        </div>
      </div>
    </div>
  );
}
