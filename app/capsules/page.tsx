"use client";

import { useState, useEffect } from "react";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { useCapsules } from "@/hooks/useCapsules";
import { Archive, Plus, Shield, ShieldAlert, Loader2, Trash2, Search, Filter } from "lucide-react";
import { useProfile } from "@/hooks/useProfile";
import { useEncryption } from "@/providers/EncryptionProvider";
import WalletConnect from "@/components/WalletConnect";

export default function CapsulesPage() {
  const { connected } = useWallet();
  const { profile } = useProfile();
  const { isUnlocked: isKeyDerived } = useEncryption();
  const { capsules, loadCapsules, createCapsule, deleteCapsule, isUploading, isLoading } = useCapsules();

  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [isPrivate, setIsPrivate] = useState(true);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState<"all" | "private" | "public">("all");

  useEffect(() => {
    if (connected) {
      loadCapsules();
    }
  }, [connected]);

  if (!connected) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-80px)] text-center p-6">
        <div className="bg-shelby-card border border-shelby-border rounded-2xl p-8 shadow-sm flex flex-col items-center max-w-md w-full">
          <Archive className="w-16 h-16 text-shelby-muted mb-6" />
          <h1 className="text-2xl font-bold text-shelby-text mb-3">Memory Capsules</h1>
          <p className="text-shelby-muted mb-8">Connect your Aptos wallet to view and create secure memory capsules.</p>
          <WalletConnect />
        </div>
      </div>
    );
  }

  const handleCreate = async () => {
    if (!newTitle) return;
    await createCapsule(newTitle, newDesc, isPrivate);
    setIsCreating(false);
    setNewTitle("");
    setNewDesc("");
  };

  const filteredCapsules = capsules.filter(cap => {
    const matchesSearch = cap.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          cap.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterMode === "all" ? true :
                          filterMode === "private" ? cap.is_private : !cap.is_private;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="max-w-6xl mx-auto p-6 md:p-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-shelby-text mb-2 flex items-center gap-3">
            <Archive className="w-8 h-8 text-shelby-primary" />
            Memory Capsules
          </h1>
          <p className="text-shelby-muted">Securely store your permanent memories. <span className="font-semibold text-shelby-text">{capsules.length} total capsules.</span></p>
        </div>
        <button
          onClick={() => setIsCreating(true)}
          className="bg-shelby-primary hover:bg-shelby-accent text-white font-bold py-3 px-6 rounded-xl shadow-lg shadow-shelby-primary/20 transition-all flex items-center gap-2 hover:-translate-y-0.5"
        >
          <Plus className="w-5 h-5" />
          New Capsule
        </button>
      </div>

      {isCreating && (
        <div className="bg-shelby-card border border-shelby-border rounded-2xl p-6 mb-8 shadow-sm">
          <h2 className="text-xl font-bold text-shelby-text mb-4">Create New Capsule</h2>
          <div className="space-y-4 max-w-xl">
            <div>
              <label className="block text-sm font-medium text-shelby-muted mb-1 uppercase tracking-wider">Title</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full bg-shelby-bg border border-shelby-border rounded-xl px-4 py-3 text-shelby-text focus:outline-none focus:border-shelby-primary shadow-sm transition-colors"
                placeholder="e.g. Summer 2026"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-shelby-muted mb-1 uppercase tracking-wider">Description</label>
              <textarea
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="w-full bg-shelby-bg border border-shelby-border rounded-xl px-4 py-3 text-shelby-text focus:outline-none focus:border-shelby-primary resize-none shadow-sm transition-colors"
                placeholder="What's this memory about?"
              />
            </div>
            
            <div className="flex items-center gap-4 bg-shelby-bg p-2 rounded-xl border border-shelby-border/50">
              <button 
                onClick={() => setIsPrivate(true)}
                className={`flex-1 py-3 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-colors ${isPrivate ? 'bg-amber-500 text-zinc-900 shadow-sm' : 'text-shelby-muted hover:bg-shelby-card border border-transparent'}`}
              >
                <Shield className="w-4 h-4" /> Personal (Encrypted)
              </button>
              <button 
                onClick={() => setIsPrivate(false)}
                className={`flex-1 py-3 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-colors ${!isPrivate ? 'bg-shelby-primary text-white shadow-sm' : 'text-shelby-muted hover:bg-shelby-card border border-transparent'}`}
              >
                <Archive className="w-4 h-4" /> Shared (Public)
              </button>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-shelby-border/50">
              <button
                onClick={() => setIsCreating(false)}
                className="px-6 py-3 rounded-xl font-semibold text-shelby-muted hover:text-shelby-text hover:bg-shelby-bg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                disabled={!newTitle || isUploading}
                className="bg-shelby-light hover:bg-white disabled:bg-shelby-light/50 disabled:text-shelby-bg/50 text-shelby-bg px-8 py-3 rounded-xl font-bold transition-colors flex items-center gap-2 shadow-sm"
              >
                {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Create"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filters and Search Toolbar */}
      {!isLoading && capsules.length > 0 && (
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6 bg-shelby-card p-2 rounded-xl border border-shelby-border shadow-sm">
          <div className="flex items-center gap-1 w-full sm:w-auto">
            <button 
              onClick={() => setFilterMode("all")}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${filterMode === "all" ? "bg-shelby-bg text-shelby-text shadow-sm" : "text-shelby-muted hover:bg-shelby-bg/50"}`}
            >
              All
            </button>
            <button 
              onClick={() => setFilterMode("private")}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${filterMode === "private" ? "bg-amber-500/10 text-amber-500 border border-amber-500/20 shadow-sm" : "text-shelby-muted hover:bg-shelby-bg/50"}`}
            >
              <Shield className="w-3 h-3" /> Private
            </button>
            <button 
              onClick={() => setFilterMode("public")}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${filterMode === "public" ? "bg-shelby-primary/10 text-shelby-primary border border-shelby-primary/20 shadow-sm" : "text-shelby-muted hover:bg-shelby-bg/50"}`}
            >
              <Archive className="w-3 h-3" /> Public
            </button>
          </div>
          
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-shelby-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search capsules..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-shelby-bg border border-shelby-border rounded-lg pl-9 pr-3 py-2 text-sm text-shelby-text focus:outline-none focus:border-shelby-primary transition-colors"
            />
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="w-8 h-8 text-shelby-primary animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredCapsules.map(capsule => (
            <div key={capsule.capsule_uuid} className="bg-shelby-card border border-shelby-border rounded-2xl p-5 hover:border-shelby-primary/50 transition-all group relative overflow-hidden shadow-sm hover:shadow-md flex flex-col h-full">
              <div className="flex justify-between items-start mb-3">
                {capsule.is_private ? (
                  <div className="bg-amber-500/10 text-amber-500 px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 border border-amber-500/20">
                    <Shield className="w-3 h-3" /> Encrypted
                  </div>
                ) : (
                  <div className="bg-shelby-primary/10 text-shelby-bright px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 border border-shelby-primary/20">
                    Public
                  </div>
                )}
                <button
                  onClick={() => deleteCapsule(capsule.capsule_uuid)}
                  className="text-shelby-muted hover:text-red-400 transition-colors p-1.5 rounded-lg hover:bg-red-400/10 opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              
              <h3 className="text-lg font-bold text-shelby-text mb-2 line-clamp-1">{capsule.title}</h3>
              <p className="text-shelby-muted text-sm line-clamp-3 mb-4 flex-1">{capsule.description}</p>
              
              <div className="flex justify-between items-center border-t border-shelby-border pt-4 mt-auto">
                <span className="text-xs font-medium text-shelby-text bg-shelby-bg px-2 py-1 rounded-md border border-shelby-border">
                  0 Entries
                </span>
                <span className="text-[10px] text-shelby-muted uppercase tracking-wider font-semibold">
                  {new Date(capsule.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
          
          {filteredCapsules.length === 0 && !isCreating && capsules.length > 0 && (
            <div className="col-span-full py-20 text-center text-shelby-muted bg-shelby-card rounded-2xl border border-shelby-border">
              <Filter className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p className="font-semibold text-shelby-text">No matches found</p>
              <p className="text-sm mt-1">Try adjusting your filters or search query.</p>
            </div>
          )}

          {capsules.length === 0 && !isCreating && (
            <div className="col-span-full flex flex-col items-center justify-center py-24 text-center border-2 border-dashed border-shelby-border rounded-3xl bg-shelby-card/30">
              <div className="w-20 h-20 bg-shelby-card rounded-full flex items-center justify-center mb-6 shadow-sm border border-shelby-border">
                <Archive className="w-10 h-10 text-shelby-primary/50" />
              </div>
              <h3 className="text-xl font-bold text-shelby-text mb-2">No Capsules Created</h3>
              <p className="text-shelby-muted max-w-sm mb-6">Memory capsules allow you to store private files, documents, and notes perpetually on the blockchain.</p>
              <button
                onClick={() => setIsCreating(true)}
                className="bg-shelby-primary hover:bg-shelby-accent text-white font-bold py-2.5 px-6 rounded-xl shadow-lg shadow-shelby-primary/20 transition-all"
              >
                Create Your First Capsule
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
