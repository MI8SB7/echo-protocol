"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, MessageSquare, Archive, UserCircle, Settings, Menu } from "lucide-react";
import WalletConnect from "./WalletConnect";
import { useState } from "react";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const getPageTitle = () => {
    switch (pathname) {
      case "/": return "Dashboard";
      case "/messages": return "Secure Messages";
      case "/capsules": return "Memory Capsules";
      case "/profile": return "Profile & Identity";
      case "/settings": return "Settings";
      default: return "Echo Protocol";
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-shelby-bg text-shelby-text">
      
      {/* Sidebar Navigation */}
      <aside 
        className={`bg-shelby-card border-r border-shelby-border flex flex-col hidden md:flex transition-all duration-200 ease-in-out relative ${
          isCollapsed ? "w-[72px]" : "w-[240px]"
        }`}
      >
        <div className={`h-20 border-b border-shelby-border flex items-center ${isCollapsed ? "justify-center" : "px-6"} shrink-0`}>
          {!isCollapsed && (
            <div className="flex flex-col">
              <h2 className="font-extrabold text-2xl tracking-tight text-shelby-text">ECHO</h2>
              <p className="text-[10px] uppercase tracking-widest text-shelby-muted leading-tight">Protocol</p>
            </div>
          )}
          {isCollapsed && (
            <h2 className="font-extrabold text-xl tracking-tight text-shelby-text">E</h2>
          )}
        </div>

        <nav className="flex-1 py-6 flex flex-col gap-2 overflow-y-auto overflow-x-hidden">
          <NavItem href="/" icon={<LayoutDashboard className="w-5 h-5" />} label="Dashboard" active={pathname === "/"} isCollapsed={isCollapsed} />
          <NavItem href="/messages" icon={<MessageSquare className="w-5 h-5" />} label="Messages" active={pathname === "/messages"} isCollapsed={isCollapsed} />
          <NavItem href="/capsules" icon={<Archive className="w-5 h-5" />} label="Capsules" active={pathname === "/capsules"} isCollapsed={isCollapsed} />
          <NavItem href="/profile" icon={<UserCircle className="w-5 h-5" />} label="Profile" active={pathname === "/profile"} isCollapsed={isCollapsed} />
        </nav>

        <div className="py-4 border-t border-shelby-border">
          <NavItem href="/settings" icon={<Settings className="w-5 h-5" />} label="Settings" active={pathname === "/settings"} isCollapsed={isCollapsed} />
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        
        {/* Top Header */}
        <header className="h-20 bg-shelby-bg/80 backdrop-blur-md border-b border-shelby-border flex items-center justify-between px-4 md:px-8 z-10 shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="p-2 hover:bg-shelby-card rounded-xl text-shelby-muted hover:text-shelby-text transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-xl md:text-2xl font-bold text-shelby-text tracking-tight">{getPageTitle()}</h1>
          </div>
          <div className="flex items-center gap-4 md:gap-6">
            <div className="hidden md:flex items-center gap-2 bg-shelby-card px-3 py-1.5 rounded-full border border-shelby-border shadow-sm">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs font-medium text-shelby-muted uppercase tracking-wider">Shelby Testnet</span>
            </div>
            <WalletConnect />
          </div>
        </header>

        {/* Scrollable Page Content */}
        <div className="flex-1 overflow-y-auto relative">
          {children}
        </div>
      </main>
    </div>
  );
}

function NavItem({ href, icon, label, active, isCollapsed }: { href: string, icon: React.ReactNode, label: string, active: boolean, isCollapsed: boolean }) {
  return (
    <div className="px-3 relative group">
      <Link 
        href={href}
        className={`flex items-center ${isCollapsed ? "justify-center px-0" : "gap-3 px-4"} py-3 rounded-xl transition-all font-medium ${
          active 
            ? "bg-shelby-primary/10 text-shelby-bright border border-shelby-primary/20 shadow-sm" 
            : "text-shelby-muted border border-transparent hover:bg-shelby-bg hover:text-shelby-text"
        }`}
      >
        <div className={`${active ? "text-shelby-primary" : ""}`}>
          {icon}
        </div>
        {!isCollapsed && <span className="whitespace-nowrap">{label}</span>}
      </Link>
      
      {/* Tooltip for collapsed state */}
      {isCollapsed && (
        <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-shelby-card border border-shelby-border text-shelby-text text-sm rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50">
          {label}
        </div>
      )}
    </div>
  );
}
