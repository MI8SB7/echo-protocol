"use client";

import { useState, useEffect, useMemo } from "react";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { useMessages } from "@/hooks/useMessages";
import { useEncryption } from "@/providers/EncryptionProvider";
import { Shield, KeyRound, Loader2, Send, MessageSquare, Search, UserCircle, Clock } from "lucide-react";
import WalletConnect from "@/components/WalletConnect";

export default function MessagesPage() {
  const { connected, account } = useWallet();
  const { isUnlocked, unlock } = useEncryption();
  const { messages, isLoading, sendMessage, loadInbox, isUploading } = useMessages();
  
  const [recipient, setRecipient] = useState("");
  const [messageText, setMessageText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeThread, setActiveThread] = useState<string | null>(null);

  // Group messages by sender/recipient to form threads
  const threads = useMemo(() => {
    if (!account) return [];
    const myAddress = account.address.toString();
    const map = new Map<string, typeof messages>();
    
    messages.forEach(msg => {
      const otherParty = msg.sender === myAddress ? msg.recipient : msg.sender;
      if (!map.has(otherParty)) map.set(otherParty, []);
      map.get(otherParty)!.push(msg);
    });

    return Array.from(map.entries()).map(([address, msgs]) => {
      msgs.sort((a, b) => a.created_at - b.created_at);
      return {
        address,
        messages: msgs,
        lastMessage: msgs[msgs.length - 1],
      };
    }).sort((a, b) => b.lastMessage.created_at - a.lastMessage.created_at);
  }, [messages, account]);

  const filteredThreads = threads.filter(t => t.address.toLowerCase().includes(searchQuery.toLowerCase()));

  if (!connected) {
    return (
      <div className="flex h-[calc(100vh-80px)] items-center justify-center p-6">
        <div className="bg-shelby-card border border-shelby-border rounded-2xl p-8 shadow-sm flex flex-col items-center text-center max-w-md w-full">
          <MessageSquare className="w-16 h-16 text-shelby-muted mb-6" />
          <h1 className="text-2xl font-bold text-shelby-text mb-3">Connect Wallet</h1>
          <p className="text-shelby-muted mb-8">Please connect your Aptos wallet to view your secure inbox and chat history.</p>
          <WalletConnect />
        </div>
      </div>
    );
  }

  if (!isUnlocked) {
    return (
      <div className="flex h-[calc(100vh-80px)] items-center justify-center p-6">
        <div className="bg-shelby-card border border-shelby-border rounded-2xl p-8 shadow-sm flex flex-col items-center text-center max-w-md w-full">
          <Shield className="w-20 h-20 text-amber-500 mb-6" />
          <h1 className="text-2xl font-bold text-shelby-text mb-3">Inbox Locked</h1>
          <p className="text-shelby-muted mb-8">
            Your messages are end-to-end encrypted. You must unlock your session keys to decrypt your inbox.
          </p>
          <button
            onClick={unlock}
            className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-900 font-bold py-3 px-8 rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2"
          >
            <KeyRound className="w-5 h-5" />
            Unlock Keys
          </button>
        </div>
      </div>
    );
  }

  const handleSend = async () => {
    if (!recipient && !activeThread) return;
    if (!messageText) return;
    
    const targetRecipient = activeThread || recipient;
    
    // MOCK_KEY: We still mock the recipient's public key until Phase 2 integration of registry lookups
    const mockRecipientPublicKeyBase64 = "MOCK_KEY"; 
    
    try {
      await sendMessage(targetRecipient, mockRecipientPublicKeyBase64, messageText);
      setMessageText("");
    } catch (e) {
      console.error(e);
    }
  };

  const activeMessages = activeThread ? threads.find(t => t.address === activeThread)?.messages || [] : [];

  return (
    <div className="flex h-[calc(100vh-80px)] w-full overflow-hidden">
      
      {/* Left Panel: Conversations List */}
      <div className="w-80 border-r border-shelby-border bg-shelby-bg flex flex-col shrink-0">
        <div className="p-4 border-b border-shelby-border">
          <div className="relative">
            <Search className="w-4 h-4 text-shelby-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search conversations..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-shelby-card border border-shelby-border rounded-xl pl-9 pr-3 py-2 text-sm text-shelby-text focus:outline-none focus:border-shelby-primary transition-colors"
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {isLoading && threads.length === 0 ? (
            <div className="flex justify-center p-8">
              <Loader2 className="w-6 h-6 text-shelby-primary animate-spin" />
            </div>
          ) : filteredThreads.length === 0 ? (
            <div className="p-8 text-center text-shelby-muted text-sm">
              No conversations found.
            </div>
          ) : (
            <div className="flex flex-col">
              {filteredThreads.map(thread => (
                <button
                  key={thread.address}
                  onClick={() => setActiveThread(thread.address)}
                  className={`flex items-start gap-3 p-4 border-b border-shelby-border/50 text-left transition-colors ${
                    activeThread === thread.address ? "bg-shelby-card" : "hover:bg-shelby-card/50"
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-shelby-bg border border-shelby-border flex items-center justify-center shrink-0">
                    <UserCircle className="w-6 h-6 text-shelby-muted" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-1">
                      <span className="font-semibold text-shelby-text text-sm truncate">
                        {thread.address.slice(0, 6)}...{thread.address.slice(-4)}
                      </span>
                      <span className="text-[10px] text-shelby-muted whitespace-nowrap ml-2">
                        {new Date(thread.lastMessage.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-shelby-muted truncate">
                      {thread.lastMessage.text_content}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
        
        <div className="p-4 border-t border-shelby-border bg-shelby-card">
           <button 
             onClick={() => { setActiveThread(null); setRecipient(""); }}
             className="w-full bg-shelby-light hover:bg-white text-shelby-bg font-bold py-2 rounded-xl text-sm transition-colors"
           >
             New Chat
           </button>
        </div>
      </div>

      {/* Right Panel: Chat Area */}
      <div className="flex-1 flex flex-col bg-shelby-bg relative">
        {!activeThread && !recipient ? (
          <div className="flex-1 flex flex-col items-center justify-center text-shelby-muted p-8 text-center">
             <MessageSquare className="w-16 h-16 mb-4 opacity-20" />
             <h3 className="text-xl font-bold text-shelby-text mb-2">Your Messages</h3>
             <p className="max-w-md text-sm">Select a conversation from the left or start a new chat to begin sending end-to-end encrypted messages.</p>
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div className="h-16 border-b border-shelby-border bg-shelby-card flex items-center px-6 shrink-0">
              <h3 className="font-bold text-shelby-text">
                {activeThread 
                  ? `Chat with ${activeThread.slice(0, 6)}...${activeThread.slice(-4)}` 
                  : "New Conversation"
                }
              </h3>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {!activeThread ? (
                <div className="max-w-xl mx-auto space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-shelby-muted mb-1 uppercase tracking-wider">Recipient Address</label>
                    <input
                      type="text"
                      value={recipient}
                      onChange={(e) => setRecipient(e.target.value)}
                      className="w-full bg-shelby-card border border-shelby-border rounded-xl px-4 py-3 text-sm text-shelby-text focus:outline-none focus:border-shelby-primary transition-colors"
                      placeholder="0x..."
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {activeMessages.map(msg => {
                    const isMe = msg.sender === account?.address.toString();
                    return (
                      <div key={msg.message_uuid} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[70%] rounded-2xl px-5 py-3 ${
                          isMe 
                            ? 'bg-shelby-primary text-white rounded-br-none' 
                            : 'bg-shelby-card border border-shelby-border text-shelby-text rounded-bl-none'
                        }`}>
                          <p className="text-sm break-words">{msg.text_content}</p>
                          <div className={`text-[10px] mt-1 text-right ${isMe ? 'text-white/70' : 'text-shelby-muted'}`}>
                            {new Date(msg.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Message Input */}
            <div className="p-4 bg-shelby-card border-t border-shelby-border shrink-0">
              <div className="max-w-4xl mx-auto relative">
                <textarea
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Type a secure message..."
                  className="w-full bg-shelby-bg border border-shelby-border rounded-xl pl-4 pr-12 py-3 text-sm text-shelby-text focus:outline-none focus:border-shelby-primary resize-none h-14 custom-scrollbar"
                />
                <button
                  onClick={handleSend}
                  disabled={(!recipient && !activeThread) || !messageText || isUploading}
                  className="absolute right-2 top-2 p-2 bg-shelby-primary hover:bg-shelby-accent disabled:bg-shelby-border disabled:text-shelby-muted text-white rounded-lg transition-colors"
                >
                  {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
