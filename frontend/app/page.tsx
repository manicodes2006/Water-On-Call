"use client";

import Link from "next/link";
import { Droplets, User, Store, Bike, ShieldCheck } from "lucide-react";
import { useAuth, roleHomePath } from "@/context/AuthContext";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace(roleHomePath(user.role));
    }
  }, [user, loading, router]);

  if (loading) return null;

  return (
    <main className="flex-1 flex flex-col items-center justify-center px-4 py-16 bg-gradient-to-b from-sky-50 to-white">
      <div className="flex items-center gap-2 mb-3">
        <Droplets className="w-10 h-10 text-sky-600" />
        <h1 className="text-4xl font-bold text-slate-900">Water On Call</h1>
      </div>
      <p className="text-slate-500 mb-12 text-lg">Clean Water. Delivered Anytime.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 w-full max-w-2xl">
        <RoleCard
          icon={<User className="w-7 h-7" />}
          title="I'm a Customer"
          subtitle="Order water for home or office"
          loginHref="/customer/login"
          registerHref="/customer/register"
          color="bg-sky-600"
        />
        <RoleCard
          icon={<Store className="w-7 h-7" />}
          title="I'm a Vendor"
          subtitle="Sell water products, manage orders"
          loginHref="/vendor/login"
          registerHref="/vendor/register"
          color="bg-emerald-600"
        />
        <RoleCard
          icon={<Bike className="w-7 h-7" />}
          title="Delivery Partner"
          subtitle="Accept orders & deliver"
          loginHref="/delivery/login"
          color="bg-amber-600"
        />
        <RoleCard
          icon={<ShieldCheck className="w-7 h-7" />}
          title="Admin"
          subtitle="Platform management"
          loginHref="/admin/login"
          color="bg-slate-700"
        />
      </div>
    </main>
  );
}

function RoleCard({
  icon,
  title,
  subtitle,
  loginHref,
  registerHref,
  color,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  loginHref: string;
  registerHref?: string;
  color: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className={`w-12 h-12 rounded-xl ${color} text-white flex items-center justify-center mb-4`}>
        {icon}
      </div>
      <h3 className="font-semibold text-lg text-slate-900">{title}</h3>
      <p className="text-sm text-slate-500 mb-4">{subtitle}</p>
      <div className="flex gap-2">
        <Link
          href={loginHref}
          className="flex-1 text-center py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors"
        >
          Login
        </Link>
        {registerHref && (
          <Link
            href={registerHref}
            className="flex-1 text-center py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors"
          >
            Register
          </Link>
        )}
      </div>
    </div>
  );
}
