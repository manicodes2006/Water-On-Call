"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck, LayoutDashboard, Store, Bike, ClipboardList, Ticket, Users, LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function AdminNavbar() {
  const { logout } = useAuth();
  const pathname = usePathname();

  const navLink = (href: string, label: string, icon: React.ReactNode) => (
    <Link
      href={href}
      className={`flex items-center gap-1.5 text-sm font-medium px-3 py-2 rounded-lg transition-colors whitespace-nowrap ${
        pathname === href ? "bg-slate-800 text-white" : "text-slate-600 hover:bg-slate-100"
      }`}
    >
      {icon}
      <span className="hidden md:inline">{label}</span>
    </Link>
  );

  return (
    <nav className="sticky top-0 z-10 bg-white border-b border-slate-200 px-4 py-3">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
        <Link href="/admin/dashboard" className="flex items-center gap-2 shrink-0">
          <ShieldCheck className="w-6 h-6 text-slate-700" />
          <span className="font-bold text-slate-900 hidden sm:inline">Admin</span>
        </Link>
        <div className="flex items-center gap-1 overflow-x-auto">
          {navLink("/admin/dashboard", "Dashboard", <LayoutDashboard className="w-4 h-4" />)}
          {navLink("/admin/vendors", "Vendors", <Store className="w-4 h-4" />)}
          {navLink("/admin/delivery-partners", "Delivery", <Bike className="w-4 h-4" />)}
          {navLink("/admin/orders", "Orders", <ClipboardList className="w-4 h-4" />)}
          {navLink("/admin/coupons", "Coupons", <Ticket className="w-4 h-4" />)}
          {navLink("/admin/users", "Users", <Users className="w-4 h-4" />)}
          <button onClick={logout} className="flex items-center gap-1.5 text-sm font-medium px-3 py-2 rounded-lg text-slate-500 hover:bg-slate-100">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </nav>
  );
}
