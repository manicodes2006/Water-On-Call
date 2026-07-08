"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Droplets, ShoppingCart, Package, Wallet, LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

export default function CustomerNavbar() {
  const { user, logout } = useAuth();
  const { items } = useCart();
  const pathname = usePathname();
  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);

  const navLink = (href: string, label: string, icon: React.ReactNode) => (
    <Link
      href={href}
      className={`flex items-center gap-1.5 text-sm font-medium px-3 py-2 rounded-lg transition-colors ${
        pathname === href ? "bg-sky-100 text-sky-700" : "text-slate-600 hover:bg-slate-100"
      }`}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </Link>
  );

  return (
    <nav className="sticky top-0 z-10 bg-white border-b border-slate-200 px-4 py-3">
      <div className="max-w-5xl mx-auto flex items-center justify-between">
        <Link href="/customer/vendors" className="flex items-center gap-2">
          <Droplets className="w-6 h-6 text-sky-600" />
          <span className="font-bold text-slate-900 hidden sm:inline">Water On Call</span>
        </Link>

        <div className="flex items-center gap-1">
          {navLink("/customer/vendors", "Vendors", <Droplets className="w-4 h-4" />)}
          {navLink(
            "/customer/cart",
            "Cart",
            <span className="relative">
              <ShoppingCart className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-sky-600 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </span>
          )}
          {navLink("/customer/orders", "Orders", <Package className="w-4 h-4" />)}
          {navLink("/customer/wallet", "Wallet", <Wallet className="w-4 h-4" />)}
          <button
            onClick={logout}
            className="flex items-center gap-1.5 text-sm font-medium px-3 py-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
      <p className="max-w-5xl mx-auto text-xs text-slate-400 mt-1">Hi, {user?.name}</p>
    </nav>
  );
}
