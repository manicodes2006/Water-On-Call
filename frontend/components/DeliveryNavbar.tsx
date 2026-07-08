"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bike, LayoutDashboard, Wallet, LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function DeliveryNavbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const navLink = (href: string, label: string, icon: React.ReactNode) => (
    <Link
      href={href}
      className={`flex items-center gap-1.5 text-sm font-medium px-3 py-2 rounded-lg transition-colors ${
        pathname === href ? "bg-amber-100 text-amber-700" : "text-slate-600 hover:bg-slate-100"
      }`}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </Link>
  );

  return (
    <nav className="sticky top-0 z-10 bg-white border-b border-slate-200 px-4 py-3">
      <div className="max-w-3xl mx-auto flex items-center justify-between">
        <Link href="/delivery/dashboard" className="flex items-center gap-2">
          <Bike className="w-6 h-6 text-amber-600" />
          <span className="font-bold text-slate-900 hidden sm:inline">Delivery Partner</span>
        </Link>
        <div className="flex items-center gap-1">
          {navLink("/delivery/dashboard", "Orders", <LayoutDashboard className="w-4 h-4" />)}
          {navLink("/delivery/earnings", "Earnings", <Wallet className="w-4 h-4" />)}
          <button onClick={logout} className="flex items-center gap-1.5 text-sm font-medium px-3 py-2 rounded-lg text-slate-500 hover:bg-slate-100">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
      <p className="max-w-3xl mx-auto text-xs text-slate-400 mt-1">{user?.name}</p>
    </nav>
  );
}
