"use client";

import { useEffect, useState } from "react";
import { Power, MapPin, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import ProtectedRoute from "@/components/ProtectedRoute";
import DeliveryNavbar from "@/components/DeliveryNavbar";
import api, { getErrorMessage } from "@/lib/api";
import { ApiResponse, Order } from "@/types";

function DeliveryDashboardContent() {
  const [isAvailable, setIsAvailable] = useState(false);
  const [availableOrders, setAvailableOrders] = useState<Order[]>([]);
  const [myDeliveries, setMyDeliveries] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [actingOn, setActingOn] = useState<string | null>(null);

  const fetchAll = async () => {
    try {
      const [availRes, mineRes] = await Promise.all([
        api.get<ApiResponse<Order[]>>("/delivery/orders/available"),
        api.get<ApiResponse<Order[]>>("/delivery/orders/my"),
      ]);
      setAvailableOrders(availRes.data.data);
      setMyDeliveries(mineRes.data.data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
    const interval = setInterval(fetchAll, 15000);
    return () => clearInterval(interval);
  }, []);

  const toggleAvailability = async () => {
    try {
      const res = await api.patch<ApiResponse<{ isAvailable: boolean }>>("/delivery/availability", {
        isAvailable: !isAvailable,
      });
      setIsAvailable(res.data.data.isAvailable);
      toast.success(res.data.data.isAvailable ? "You're now online" : "You're now offline");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const acceptOrder = async (orderId: string) => {
    setActingOn(orderId);
    try {
      await api.patch(`/delivery/orders/${orderId}/accept`);
      toast.success("Order accepted");
      fetchAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActingOn(null);
    }
  };

  const updateStatus = async (orderId: string, status: string) => {
    setActingOn(orderId);
    try {
      await api.patch(`/delivery/orders/${orderId}/status`, { status });
      toast.success(`Marked as ${status.replace(/_/g, " ")}`);
      fetchAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActingOn(null);
    }
  };

  const activeDeliveries = myDeliveries.filter((o) => !["delivered", "cancelled"].includes(o.status));

  return (
    <>
      <DeliveryNavbar />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Deliveries</h1>
          <button
            onClick={toggleAvailability}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${
              isAvailable ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-600"
            }`}
          >
            <Power className="w-4 h-4" />
            {isAvailable ? "Online" : "Offline"}
          </button>
        </div>

        {loading ? (
          <p className="text-slate-400 text-sm">Loading...</p>
        ) : (
          <>
            {activeDeliveries.length > 0 && (
              <>
                <h2 className="font-semibold text-slate-900 mb-3">My Active Deliveries</h2>
                <div className="space-y-3 mb-8">
                  {activeDeliveries.map((o) => (
                    <div key={o._id} className="bg-white rounded-xl border border-amber-200 p-4">
                      <p className="font-medium text-sm text-slate-900">{o.orderNumber}</p>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                        <MapPin className="w-3 h-3" /> {o.deliveryAddress.line1}, {o.deliveryAddress.city} - {o.deliveryAddress.pincode}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">Status: {o.status.replace(/_/g, " ")}</p>
                      <div className="flex gap-2 mt-3">
                        {o.status === "preparing" && (
                          <button
                            onClick={() => updateStatus(o._id, "out_for_delivery")}
                            disabled={actingOn === o._id}
                            className="flex-1 py-2 rounded-lg bg-purple-600 text-white text-xs font-medium hover:bg-purple-700 disabled:opacity-60"
                          >
                            Start Delivery
                          </button>
                        )}
                        {o.status === "out_for_delivery" && (
                          <button
                            onClick={() => updateStatus(o._id, "delivered")}
                            disabled={actingOn === o._id}
                            className="flex-1 py-2 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 disabled:opacity-60 flex items-center justify-center gap-1.5"
                          >
                            <CheckCircle2 className="w-4 h-4" /> Mark Delivered
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            <h2 className="font-semibold text-slate-900 mb-3">Available Orders</h2>
            {availableOrders.length === 0 ? (
              <p className="text-sm text-slate-400">No orders waiting for pickup right now.</p>
            ) : (
              <div className="space-y-3">
                {availableOrders.map((o) => {
                  const vendor = typeof o.vendor === "object" ? o.vendor : null;
                  return (
                    <div key={o._id} className="bg-white rounded-xl border border-slate-200 p-4">
                      <p className="font-medium text-sm text-slate-900">{o.orderNumber}</p>
                      <p className="text-xs text-slate-500">{vendor?.businessName}</p>
                      <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                        <MapPin className="w-3 h-3" /> {o.deliveryAddress.city} - {o.deliveryAddress.pincode}
                      </p>
                      <button
                        onClick={() => acceptOrder(o._id)}
                        disabled={actingOn === o._id}
                        className="w-full mt-3 py-2 rounded-lg bg-amber-600 text-white text-xs font-medium hover:bg-amber-700 disabled:opacity-60"
                      >
                        {actingOn === o._id ? "Accepting..." : "Accept Order"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}

export default function DeliveryDashboardPage() {
  return (
    <ProtectedRoute allowedRole="delivery">
      <DeliveryDashboardContent />
    </ProtectedRoute>
  );
}
