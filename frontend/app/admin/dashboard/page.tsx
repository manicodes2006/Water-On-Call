"use client";

import { useEffect, useState } from "react";
import { Users, Store, Bike, ShoppingBag, IndianRupee, Clock } from "lucide-react";
import toast from "react-hot-toast";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminNavbar from "@/components/AdminNavbar";
import api, { getErrorMessage } from "@/lib/api";
import { ApiResponse } from "@/types";

interface DashboardData {
  totalCustomers: number;
  totalVendors: number;
  pendingVendors: number;
  totalDeliveryPartners: number;
  pendingDeliveryPartners: number;
  totalOrders: number;
  ordersToday: number;
  totalRevenue: number;
}

function AdminDashboardContent() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get<ApiResponse<DashboardData>>("/admin/dashboard");
        setData(res.data.data);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <>
      <AdminNavbar />
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-5">Platform Overview</h1>

        {loading ? (
          <p className="text-slate-400 text-sm">Loading...</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            <StatCard icon={<Users className="w-5 h-5" />} label="Customers" value={data?.totalCustomers ?? 0} color="bg-sky-100 text-sky-700" />
            <StatCard icon={<Store className="w-5 h-5" />} label="Vendors" value={data?.totalVendors ?? 0} color="bg-emerald-100 text-emerald-700" />
            <StatCard
              icon={<Clock className="w-5 h-5" />}
              label="Pending Vendor Approvals"
              value={data?.pendingVendors ?? 0}
              color="bg-amber-100 text-amber-700"
              alert={!!data?.pendingVendors}
            />
            <StatCard icon={<Bike className="w-5 h-5" />} label="Delivery Partners" value={data?.totalDeliveryPartners ?? 0} color="bg-purple-100 text-purple-700" />
            <StatCard
              icon={<Clock className="w-5 h-5" />}
              label="Pending Delivery Approvals"
              value={data?.pendingDeliveryPartners ?? 0}
              color="bg-amber-100 text-amber-700"
              alert={!!data?.pendingDeliveryPartners}
            />
            <StatCard icon={<ShoppingBag className="w-5 h-5" />} label="Total Orders" value={data?.totalOrders ?? 0} color="bg-slate-100 text-slate-700" />
            <StatCard icon={<ShoppingBag className="w-5 h-5" />} label="Orders Today" value={data?.ordersToday ?? 0} color="bg-slate-100 text-slate-700" />
            <StatCard icon={<IndianRupee className="w-5 h-5" />} label="Total Revenue" value={`₹${data?.totalRevenue ?? 0}`} color="bg-emerald-100 text-emerald-700" />
          </div>
        )}
      </main>
    </>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
  alert,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color: string;
  alert?: boolean;
}) {
  return (
    <div className={`bg-white rounded-xl border p-4 ${alert ? "border-amber-300" : "border-slate-200"}`}>
      <div className={`w-9 h-9 rounded-lg ${color} flex items-center justify-center mb-2`}>{icon}</div>
      <p className="text-xs text-slate-400">{label}</p>
      <p className="text-xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute allowedRole="admin">
      <AdminDashboardContent />
    </ProtectedRoute>
  );
}
