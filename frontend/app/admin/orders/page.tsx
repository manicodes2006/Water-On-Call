"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminNavbar from "@/components/AdminNavbar";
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

function AdminOrdersContent() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const params = filter ? { status: filter } : {};
        const res = await api.get<ApiResponse<Order[]>>("/admin/orders", { params });
        setOrders(res.data.data);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    })();
  }, [filter]);

  return (
    <>
      <AdminNavbar />
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-4">All Orders</h1>

        <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
          {["", "placed", "confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${
                filter === s ? "bg-slate-800 text-white" : "bg-white border border-slate-200 text-slate-600"
              }`}
            >
              {s === "" ? "All" : s.replace(/_/g, " ")}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-slate-400 text-sm">Loading...</p>
        ) : orders.length === 0 ? (
          <p className="text-slate-400 text-sm">No orders found.</p>
        ) : (
          <div className="overflow-x-auto bg-white rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  <th className="text-left px-4 py-3">Order #</th>
                  <th className="text-left px-4 py-3">Customer</th>
                  <th className="text-left px-4 py-3">Vendor</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-right px-4 py-3">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((o) => {
                  const customer = typeof o.customer === "object" ? o.customer : null;
                  const vendor = typeof o.vendor === "object" ? o.vendor : null;
                  return (
                    <tr key={o._id}>
                      <td className="px-4 py-3 font-medium text-slate-900">{o.orderNumber}</td>
                      <td className="px-4 py-3 text-slate-600">{customer?.name}</td>
                      <td className="px-4 py-3 text-slate-600">{vendor?.businessName}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[o.status]}`}>
                          {o.status.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-slate-900">₹{o.pricing.total}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}

export default function AdminOrdersPage() {
  return (
    <ProtectedRoute allowedRole="admin">
      <AdminOrdersContent />
    </ProtectedRoute>
  );
}
