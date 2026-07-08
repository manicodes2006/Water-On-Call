"use client";

import { useEffect, useState } from "react";
import { ShoppingBag, TrendingUp, XCircle, IndianRupee } from "lucide-react";
import toast from "react-hot-toast";
import ProtectedRoute from "@/components/ProtectedRoute";
import VendorNavbar from "@/components/VendorNavbar";
import api, { getErrorMessage } from "@/lib/api";
import { ApiResponse } from "@/types";

interface Analytics {
  totalOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  totalRevenue: number;
  topProducts: { _id: string; totalSold: number }[];
}

function VendorDashboardContent() {
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get<ApiResponse<Analytics>>("/vendor/analytics");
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
      <VendorNavbar />
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-5">Dashboard</h1>

        {loading ? (
          <p className="text-slate-400 text-sm">Loading...</p>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
              <StatCard icon={<ShoppingBag className="w-5 h-5" />} label="Total Orders" value={data?.totalOrders ?? 0} color="bg-sky-100 text-sky-700" />
              <StatCard icon={<TrendingUp className="w-5 h-5" />} label="Delivered" value={data?.deliveredOrders ?? 0} color="bg-emerald-100 text-emerald-700" />
              <StatCard icon={<XCircle className="w-5 h-5" />} label="Cancelled" value={data?.cancelledOrders ?? 0} color="bg-red-100 text-red-700" />
              <StatCard icon={<IndianRupee className="w-5 h-5" />} label="Revenue" value={`₹${data?.totalRevenue ?? 0}`} color="bg-amber-100 text-amber-700" />
            </div>

            <h2 className="font-semibold text-slate-900 mb-3">Top Selling Products</h2>
            <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
              {!data || data.topProducts.length === 0 ? (
                <p className="text-sm text-slate-400 p-4">No sales data yet.</p>
              ) : (
                data.topProducts.map((p, i) => (
                  <div key={i} className="flex justify-between p-4 text-sm">
                    <span className="font-medium text-slate-900">{p._id}</span>
                    <span className="text-slate-500">{p.totalSold} sold</span>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </main>
    </>
  );
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string | number; color: string }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4">
      <div className={`w-9 h-9 rounded-lg ${color} flex items-center justify-center mb-2`}>{icon}</div>
      <p className="text-xs text-slate-400">{label}</p>
      <p className="text-xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

export default function VendorDashboardPage() {
  return (
    <ProtectedRoute allowedRole="vendor">
      <VendorDashboardContent />
    </ProtectedRoute>
  );
}
