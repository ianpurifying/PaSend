"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useIdentity } from "@/contexts/IdentityContext";
import {
  Briefcase,
  Shield,
  CreditCard,
  AlertTriangle,
  Search,
  Hammer,
  Wallet,
  Sparkles,
  Star,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  ChevronUp,
  ArrowRightLeft,
} from "lucide-react";
import { useState } from "react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: number;
}

const clientNav: NavItem[] = [
  { label: "Overview", href: "/client", icon: <LayoutDashboard size={18} /> },
  { label: "My Jobs", href: "/client/jobs", icon: <Briefcase size={18} /> },
  { label: "Escrow", href: "/client/escrow", icon: <Shield size={18} /> },
  { label: "Payments", href: "/client/payments", icon: <CreditCard size={18} /> },
  { label: "Disputes", href: "/client/disputes", icon: <AlertTriangle size={18} /> },
];

const freelancerNav: NavItem[] = [
  { label: "Overview", href: "/freelancer", icon: <LayoutDashboard size={18} /> },
  { label: "Find Work", href: "/explore", icon: <Search size={18} /> },
  { label: "Active Jobs", href: "/freelancer/jobs", icon: <Hammer size={18} /> },
  { label: "Payouts", href: "/freelancer/payouts", icon: <Wallet size={18} /> },
  { label: "AI Tools", href: "/freelancer/tools", icon: <Sparkles size={18} /> },
  { label: "Reputation", href: "/freelancer/reputation", icon: <Star size={18} /> },
];

const formatAddress = (addr: string) => `${addr.slice(0, 6)}...${addr.slice(-4)}`;

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { role, address, isConnected, disconnect, setRole } = useIdentity();
  const [collapsed, setCollapsed] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const navItems = role === "client" ? clientNav : freelancerNav;
  const roleLabel = role === "client" ? "Client" : "Freelancer";

  const handleSwitchRole = () => {
    const newRole = role === "client" ? "freelancer" : "client";
    setRole(newRole);
    setIsDropdownOpen(false);
    router.push(`/${newRole}`);
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col fixed left-0 top-0 h-screen border-r border-[--color-border] bg-[--color-surface] z-30 transition-all duration-300",
          collapsed ? "w-[68px]" : "w-[240px]"
        )}
      >
        {/* Logo area */}
        <div className="flex items-center h-[60px] px-4 border-b border-[--color-border]">
          <Link href="/" className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[--color-accent] flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold text-sm">P</span>
            </div>
            {!collapsed && (
              <span className="text-base font-semibold text-[--color-text-primary] truncate">
                PaSend
              </span>
            )}
          </Link>
        </div>

        {/* Role indicator */}
        {!collapsed && (
          <div className="px-4 py-3 border-b border-[--color-border]">
            <span className="text-overline text-[--color-text-muted]">
              {roleLabel} Dashboard
            </span>
          </div>
        )}

        {/* Nav items */}
        <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/client" &&
                item.href !== "/freelancer" &&
                pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-[--radius-md] text-sm font-medium transition-all duration-200",
                  collapsed && "justify-center px-2",
                  isActive
                    ? "bg-[--color-accent-muted] text-[--color-accent]"
                    : "text-[--color-text-secondary] hover:text-[--color-text-primary] hover:bg-[--color-elevated]"
                )}
                title={collapsed ? item.label : undefined}
              >
                <span className="flex-shrink-0">{item.icon}</span>
                {!collapsed && <span className="truncate">{item.label}</span>}
                {!collapsed && item.badge && item.badge > 0 && (
                  <span className="ml-auto text-xs bg-[--color-accent] text-white px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Account Section */}
        {isConnected && address && (
          <div className="relative px-2 mb-2">
            {isDropdownOpen && !collapsed && (
              <div className="absolute bottom-full left-0 w-[calc(100%-16px)] mx-2 mb-2 bg-[--color-surface] border border-[--color-border] rounded-[--radius-md] shadow-lg overflow-hidden z-50">
                <div className="p-3 border-b border-[--color-border]">
                  <p className="text-xs text-[--color-text-muted] font-medium mb-1">Connected Wallet</p>
                  <p className="text-sm font-mono text-[--color-text-primary] truncate">{address}</p>
                </div>
                <div className="p-1 border-b border-[--color-border]">
                  <button 
                    onClick={handleSwitchRole}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[--color-text-secondary] hover:text-[--color-text-primary] hover:bg-[--color-elevated] rounded-md transition-colors"
                  >
                    <ArrowRightLeft size={16} />
                    <span>Switch to {role === "client" ? "Freelancer" : "Client"}</span>
                  </button>
                </div>
                <div className="p-1">
                  <button 
                    onClick={() => {
                      disconnect();
                      setIsDropdownOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-red-500/10 rounded-md transition-colors"
                  >
                    <LogOut size={16} />
                    <span>Disconnect</span>
                  </button>
                </div>
              </div>
            )}
            
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className={cn(
                "w-full flex items-center gap-3 p-2 rounded-[--radius-md] border border-transparent hover:bg-[--color-elevated] transition-all duration-200 group",
                isDropdownOpen ? "bg-[--color-elevated] border-[--color-border]" : "",
                collapsed ? "justify-center" : "justify-between"
              )}
              title={collapsed ? "Account" : undefined}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[--color-accent] to-purple-500 flex items-center justify-center flex-shrink-0 text-white shadow-sm">
                  <Wallet size={14} />
                </div>
                {!collapsed && (
                  <div className="flex flex-col items-start min-w-0">
                    <span className="text-sm font-medium text-[--color-text-primary] truncate">
                      {formatAddress(address)}
                    </span>
                    <span className="text-xs text-[--color-text-muted] capitalize">
                      {role}
                    </span>
                  </div>
                )}
              </div>
              {!collapsed && (
                <ChevronUp 
                  size={16} 
                  className={cn(
                    "text-[--color-text-muted] transition-transform duration-200 flex-shrink-0",
                    isDropdownOpen ? "rotate-180" : "group-hover:text-[--color-text-primary]"
                  )} 
                />
              )}
            </button>
          </div>
        )}

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-center h-10 mx-2 mb-3 rounded-[--radius-md] text-[--color-text-muted] hover:text-[--color-text-secondary] hover:bg-[--color-elevated] transition-colors"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </aside>

      {/* Mobile Bottom Tab Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 glass border-t border-[--color-border] safe-area-bottom">
        <div className="flex items-center justify-around px-2 py-1">
          {navItems.slice(0, 5).map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/client" &&
                item.href !== "/freelancer" &&
                pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-0.5 px-3 py-2 rounded-lg text-[10px] font-medium transition-colors min-w-[56px]",
                  isActive
                    ? "text-[--color-accent]"
                    : "text-[--color-text-muted]"
                )}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
