"use client";

import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { useProfile } from "@/hooks/useProfile";
import { useMessages } from "@/hooks/useMessages";
import { useCapsules } from "@/hooks/useCapsules";
import { useEncryption } from "@/providers/EncryptionProvider";
import { MessageSquare, Archive, Users, Shield, UserCircle, KeyRound, CheckCircle2, Clock, Loader2, Circle, Check } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function Dashboard() {
  const { connected } = useWallet();
  const { profile, isLoading: profileLoading } = useProfile();
  const { isUnlocked: isKeyDerived, unlock: unlockEncryptionKeys } = useEncryption();
  const { messages, isLoading: messagesLoading, loadInbox } = useMessages();
  const { capsules, loadCapsules, isLoading: capsulesLoading } = useCapsules();

  // Load data if connected
  useEffect(() => {
    if (connected && profile && isKeyDerived) {
      loadInbox("0x123");
      loadCapsules();
    }
  }, [connected, profile, isKeyDerived]);

  if (!connected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6 space-y-4">
        <Shield className="w-20 h-20 text-shelby-muted mb-4" />
        <h1 className="text-3xl font-bold text-shelby-text">Welcome to Echo Protocol</h1>
        <p className="text-shelby-muted max-w-md">Connect your Aptos wallet to access the decentralized dashboard.</p>
      </div>
    );
  }

  // First-Time User Experience Onboarding
  if (!profileLoading && !profile) {
    const steps = [
      { id: 1, title: "Connect Wallet", done: connected },
      { id: 2, title: "Create Profile", done: !!profile },
      { id: 3, title: "Generate Keys", done: isKeyDerived },
      { id: 4, title: "Send First Message", done: messages.length > 0 },
      { id: 5, title: "Create First Capsule", done: capsules.length > 0 }
    ];
    const completedSteps = steps.filter(s => s.done).length;
    const progress = Math.round((completedSteps / steps.length) * 100);

    return (
      <div className="max-w-2xl mx-auto mt-10">
        <div className="bg-shelby-card border border-shelby-border rounded-2xl p-8 shadow-sm">
          <h2 className="text-2xl font-bold text-shelby-text mb-2">Welcome to Echo!</h2>
          <p className="text-shelby-muted mb-6">Let's get your decentralized identity set up so you can start sending encrypted messages.</p>
          
          <div className="mb-8">
            <div className="flex justify-between text-sm mb-2">
              <span className="font-bold text-shelby-text">Setup Progress</span>
              <span className="font-bold text-shelby-primary">{progress}%</span>
            </div>
            <div className="w-full bg-shelby-bg h-2 rounded-full overflow-hidden border border-shelby-border">
              <div className="bg-shelby-primary h-full transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="space-y-3">
            <OnboardingRow title="Connect Wallet" done={connected} />
            <OnboardingRow title="Create Profile" done={!!profile} action={<Link href="/profile" className="text-xs bg-shelby-light text-shelby-bg px-3 py-1 rounded-md font-bold">Go to Profile</Link>} />
            <OnboardingRow title="Generate Keys" done={isKeyDerived} action={<button onClick={unlockEncryptionKeys} className="text-xs bg-shelby-light text-shelby-bg px-3 py-1 rounded-md font-bold">Unlock</button>} />
            <OnboardingRow title="Send First Message" done={messages.length > 0} />
            <OnboardingRow title="Create First Capsule" done={capsules.length > 0} />
          </div>
        </div>
      </div>
    );
  }

  const isLoading = profileLoading || messagesLoading || capsulesLoading;
  
  // Calculate specific metrics
  const totalConversations = new Set(messages.map(m => m.sender)).size;
  const totalMessages = messages.length;
  const totalCapsules = capsules.length;
  const totalEntries = 0; // Mocked until we load actual entries
  const knownUsers = totalConversations;
  const activeChats = totalConversations;

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-10">
      
      {/* Section 1: Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <QuickAction href="/messages" icon={<MessageSquare className="w-5 h-5 text-shelby-primary" />} title="New Message" />
        <QuickAction href="/capsules" icon={<Archive className="w-5 h-5 text-amber-500" />} title="Create Capsule" />
        <QuickAction href="/profile" icon={<UserCircle className="w-5 h-5 text-blue-400" />} title="Edit Profile" />
        
        {isKeyDerived ? (
          <div className="bg-shelby-bg border border-shelby-border p-4 rounded-xl flex items-center gap-3 opacity-50 cursor-not-allowed">
            <KeyRound className="w-5 h-5 text-green-500" />
            <span className="font-semibold text-shelby-text">Keys Unlocked</span>
          </div>
        ) : (
          <button onClick={unlockEncryptionKeys} className="bg-shelby-card hover:bg-shelby-border border border-shelby-border p-4 rounded-xl flex items-center gap-3 transition-colors text-left group shadow-sm">
            <KeyRound className="w-5 h-5 text-amber-500 group-hover:scale-110 transition-transform" />
            <span className="font-semibold text-shelby-text group-hover:text-amber-500 transition-colors">Unlock Keys</span>
          </button>
        )}
      </div>

      {/* Section 2: Statistics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="Messages" value1={isKeyDerived ? totalConversations.toString() : "-"} label1="Conversations" value2={isKeyDerived ? totalMessages.toString() : "-"} label2="Total Msgs" icon={<MessageSquare className="w-4 h-4" />} />
        <StatCard title="Capsules" value1={isKeyDerived ? totalCapsules.toString() : "-"} label1="Total Capsules" value2={isKeyDerived ? totalEntries.toString() : "-"} label2="Entries" icon={<Archive className="w-4 h-4" />} />
        <StatCard title="Contacts" value1={isKeyDerived ? knownUsers.toString() : "-"} label1="Known Users" value2={isKeyDerived ? activeChats.toString() : "-"} label2="Active Chats" icon={<Users className="w-4 h-4" />} />
        <StatCard title="Encryption" value1={isKeyDerived ? "Ready" : "Locked"} label1="Key Status" value2={isKeyDerived ? "Active" : "None"} label2="Session" icon={<Shield className="w-4 h-4" />} status={isKeyDerived ? "good" : "warn"} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Section 3: Recent Messages */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-shelby-card border border-shelby-border rounded-2xl p-6 shadow-sm min-h-[400px] flex flex-col">
            <h3 className="text-xl font-bold text-shelby-text mb-6 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-shelby-primary" />
              Recent Messages
            </h3>

            {!isKeyDerived ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-shelby-border rounded-xl bg-shelby-bg/50">
                <Shield className="w-12 h-12 text-amber-500 mb-4" />
                <h4 className="text-lg font-bold text-shelby-text mb-2">Unlock Encryption Keys to View Messages</h4>
                <p className="text-shelby-muted text-sm mb-6 max-w-sm">Your messages are end-to-end encrypted. Unlock your encryption session to access conversations.</p>
                <button onClick={unlockEncryptionKeys} className="bg-shelby-light hover:bg-white text-shelby-bg px-6 py-2.5 rounded-xl font-bold shadow-sm transition-colors text-sm">
                  Unlock Keys
                </button>
              </div>
            ) : isLoading ? (
              <div className="flex-1 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-shelby-primary animate-spin" />
              </div>
            ) : messages.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-shelby-muted">
                <MessageSquare className="w-12 h-12 mb-3 opacity-20" />
                No recent messages.
              </div>
            ) : (
              <div className="space-y-3">
                {messages.slice(0, 5).map(msg => (
                  <div key={msg.message_uuid} className="bg-shelby-bg border border-shelby-border p-4 rounded-xl flex items-start gap-4 hover:border-shelby-primary/50 transition-colors">
                    <div className="w-10 h-10 rounded-full bg-shelby-card border border-shelby-border flex items-center justify-center shrink-0">
                      <UserCircle className="w-6 h-6 text-shelby-muted" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-1">
                        <p className="font-semibold text-shelby-text text-sm truncate">
                          {msg.sender.slice(0, 6)}...{msg.sender.slice(-4)}
                        </p>
                        <span className="text-xs text-shelby-muted flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(msg.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                      </div>
                      <p className="text-sm text-shelby-muted truncate">{msg.text_content}</p>
                    </div>
                    <div className="shrink-0 flex flex-col items-end gap-1">
                       <span className="w-2 h-2 rounded-full bg-shelby-primary" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Section 4 & 5: Capsules & Network */}
        <div className="space-y-6">
          
          <div className="bg-shelby-card border border-shelby-border rounded-2xl p-6 shadow-sm">
            <h3 className="text-xl font-bold text-shelby-text mb-6 flex items-center gap-2">
              <Archive className="w-5 h-5 text-amber-500" />
              Recent Capsules
            </h3>
            
            {!isKeyDerived ? (
               <div className="text-center p-6 border-2 border-dashed border-shelby-border rounded-xl bg-shelby-bg/50">
                 <p className="text-sm text-shelby-muted">Unlock keys to view encrypted capsules.</p>
               </div>
            ) : capsules.length === 0 ? (
               <div className="text-center p-6 border-2 border-dashed border-shelby-border rounded-xl bg-shelby-bg/50">
                 <p className="text-sm text-shelby-muted">No capsules found.</p>
               </div>
            ) : (
              <div className="space-y-3">
                {capsules.slice(0, 3).map(cap => (
                  <div key={cap.capsule_uuid} className="bg-shelby-bg border border-shelby-border p-3 rounded-xl flex flex-col gap-2">
                    <div className="flex justify-between items-start">
                      <span className="font-semibold text-shelby-text text-sm truncate pr-2">{cap.title}</span>
                      {cap.is_private ? (
                        <span className="text-[10px] bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded font-bold border border-amber-500/20">Private</span>
                      ) : (
                        <span className="text-[10px] bg-shelby-primary/10 text-shelby-primary px-2 py-0.5 rounded font-bold border border-shelby-primary/20">Shared</span>
                      )}
                    </div>
                    <div className="flex justify-between items-center text-xs text-shelby-muted">
                      <span>0 Entries</span>
                      <span>{new Date(cap.updated_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-shelby-card border border-shelby-border rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-shelby-text mb-4 flex items-center gap-2">
               Network Status
            </h3>
            <div className="space-y-2">
              <NetworkRow label="Shelby Connected" active={true} />
              <NetworkRow label="Aptos Connected" active={true} />
              <NetworkRow label="Wallet Connected" active={connected} />
              <NetworkRow label="Encryption Ready" active={isKeyDerived} />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

function QuickAction({ href, icon, title }: { href: string, icon: React.ReactNode, title: string }) {
  return (
    <Link href={href} className="bg-shelby-card hover:bg-shelby-border border border-shelby-border p-4 rounded-xl flex items-center gap-3 transition-colors group shadow-sm">
      <div className="group-hover:scale-110 transition-transform">{icon}</div>
      <span className="font-semibold text-shelby-text">{title}</span>
    </Link>
  );
}

function StatCard({ title, value1, label1, value2, label2, icon, status }: any) {
  return (
    <div className="bg-shelby-bg border border-shelby-border p-4 rounded-xl shadow-sm">
      <div className="flex justify-between items-start mb-4">
        <span className="text-xs font-bold text-shelby-muted uppercase tracking-wider">{title}</span>
        <div className="text-shelby-muted">{icon}</div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
           <div className={`text-xl font-bold ${status === 'warn' ? 'text-amber-500' : status === 'good' ? 'text-green-500' : 'text-shelby-text'}`}>{value1}</div>
           <div className="text-[10px] text-shelby-muted uppercase tracking-wider">{label1}</div>
        </div>
        <div>
           <div className={`text-xl font-bold ${status === 'warn' ? 'text-amber-500' : status === 'good' ? 'text-green-500' : 'text-shelby-text'}`}>{value2}</div>
           <div className="text-[10px] text-shelby-muted uppercase tracking-wider">{label2}</div>
        </div>
      </div>
    </div>
  );
}

function OnboardingRow({ title, done, action }: any) {
  return (
    <div className={`flex items-center justify-between p-3 rounded-xl border ${done ? 'bg-shelby-bg border-shelby-border opacity-70' : 'bg-shelby-card border-shelby-primary/50'}`}>
      <div className="flex items-center gap-3">
        {done ? <CheckCircle2 className="w-5 h-5 text-green-500" /> : <Circle className="w-5 h-5 text-shelby-muted" />}
        <span className={`text-sm font-medium ${done ? 'text-shelby-muted line-through' : 'text-shelby-text'}`}>{title}</span>
      </div>
      {action && !done && (
        <div>{action}</div>
      )}
    </div>
  );
}

function NetworkRow({ label, active }: { label: string, active: boolean }) {
  return (
    <div className="flex justify-between items-center bg-shelby-bg p-3 rounded-lg border border-shelby-border/50">
      <span className="text-sm font-medium text-shelby-muted">{label}</span>
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${active ? 'bg-green-500 animate-pulse' : 'bg-amber-500'}`} />
        <span className={`text-xs font-bold ${active ? 'text-green-500' : 'text-amber-500'}`}>{active ? 'Active' : 'Pending'}</span>
      </div>
    </div>
  );
}
