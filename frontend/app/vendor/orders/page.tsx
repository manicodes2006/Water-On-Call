"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import ProtectedRoute from "@/components/ProtectedRoute";
import VendorNavbar from "@/components/VendorNavbar";
import api, { getErrorMessage } from "@/lib/api";
import { ApiResponse, Order } from "@/types";

const NEXT_STATUS: Record<string, string | null> = {
  placed: "confirmed",
  confirmed: "preparing",
  preparing: "out_for_delivery",
  out_for_delivery: null,
  delivered: null,
  cancelled: null,
};

const statusColors: Record<string, string> = {
  placed: "bg-slate-100 text-slate-700",
  confirmed: "bg-blue-100 text-blue-700",
  preparing: "bg-amber-100 text-amber-700",
  out_for_delivery: "bg-purple-100 text-purple-700",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-700",
};

function VendorOrdersContent() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [updating, setUpdating] = useState<string | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = filter ? { status: filter } : {};
      const res = await api.get<ApiResponse<Order[]>>("/vendor/orders", { params });
      setOrders(res.data.data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const advanceStatus = async (order: Order) => {
    const next = NEXT_STATUS[order.status];
    if (!next) return;
    setUpdating(order._id);
    try {
      await api.patch(`/vendor/orders/${order._id}/status`, { status: next });
      toast.success(`Order marked as ${next.replace(/_/g, " ")}`);
      fetchOrders();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUpdating(null);
    }
  };

  return (
    <>
      <VendorNavbar />
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-4">Orders</h1>

        <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
          {["", "placed", "confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${
                filter === s ? "bg-emerald-600 text-white" : "bg-white border border-slate-200 text-slate-600"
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
          <div className="space-y-3">
            {orders.map((o) => {
              const customer = typeof o.customer === "object" ? o.customer : null;
              const next = NEXT_STATUS[o.status];
              return (
                <div key={o._id} className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium text-sm text-slate-900">{o.orderNumber}</p>
                      <p className="text-xs text-slate-500">{customer?.name} · {customer?.phone}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[o.status]}`}>
                      {o.status.replace(/_/g, " ")}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mb-2">
                    {o.deliveryAddress.line1}, {o.deliveryAddress.city} - {o.deliveryAddress.pincode}
                  </p>
                  <div className="text-sm text-slate-700 mb-3">
                    {o.items.map((it, i) => (
                      <span key={i}>
                        {it.name} × {it.quantity}
                        {i < o.items.length - 1 ? ", " : ""}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900">₹{o.pricing.total}</span>
                    {next && (
                      <button
                        onClick={() => advanceStatus(o)}
                        disabled={updating === o._id}
                        className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 disabled:opacity-60"
                      >
                        {updating === o._id ? "Updating..." : `Mark as ${next.replace(/_/g, " ")}`}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}

export default function VendorOrdersPage() {
  return (
    <ProtectedRoute allowedRole="vendor">
      <VendorOrdersContent />
    </ProtectedRoute>
  );
}
