"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package } from "lucide-react";
import toast from "react-hot-toast";
import ProtectedRoute from "@/components/ProtectedRoute";
import CustomerNavbar from "@/components/CustomerNavbar";
import api, { getErrorMessage } from "@/lib/api";
import { ApiResponse, Order } from "@/types";

const statusColors: Record<string, string> = {
  placed: "bg-slate-100 text-slate-700",
  confirmed: "bg-blue-100 text-blue-700",
  preparing: "bg-amber-100 text-amber-700",
  out_for_delivery: "bg-purple-100 text-purple-700",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-700",
};

function OrdersPageContent() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get<ApiResponse<Order[]>>("/customer/orders");
        setOrders(res.data.data);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <>
      <CustomerNavbar />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-5">Order History</h1>

        {loading ? (
          <p className="text-slate-400 text-sm">Loading orders...</p>
        ) : orders.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <Package className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p>No orders yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((o) => (
              <Link
                key={o._id}
                href={`/customer/orders/${o._id}`}
                className="block bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-sm text-slate-900">{o.orderNumber}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[o.status]}`}>
                    {o.status.replace(/_/g, " ")}
                  </span>
                </div>
                <p className="text-sm text-slate-500">
                  {typeof o.vendor === "object" ? o.vendor.businessName : ""} · {o.items.length} item(s)
                </p>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-xs text-slate-400">
                    {new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                  <span className="font-semibold text-slate-900">₹{o.pricing.total}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </>
  );
}

export default function OrdersPage() {
  return (
    <ProtectedRoute allowedRole="customer">
      <OrdersPageContent />
    </ProtectedRoute>
  );
}
