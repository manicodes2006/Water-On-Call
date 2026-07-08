"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, Circle, Star, Phone } from "lucide-react";
import toast from "react-hot-toast";
import ProtectedRoute from "@/components/ProtectedRoute";
import CustomerNavbar from "@/components/CustomerNavbar";
import api, { getErrorMessage } from "@/lib/api";
import { ApiResponse, Order } from "@/types";

const STAGES = ["placed", "confirmed", "preparing", "out_for_delivery", "delivered"];

function OrderTrackContent() {
  const { orderId } = useParams<{ orderId: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const fetchOrder = async () => {
    try {
      const res = await api.get<ApiResponse<Order>>(`/customer/orders/${orderId}`);
      setOrder(res.data.data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
    // Poll every 10s for live status updates (simple alternative to websockets for MVP)
    const interval = setInterval(fetchOrder, 10000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  const handleCancel = async () => {
    if (!confirm("Cancel this order?")) return;
    setCancelling(true);
    try {
      await api.patch(`/customer/orders/${orderId}/cancel`);
      toast.success("Order cancelled");
      fetchOrder();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <>
        <CustomerNavbar />
        <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-16 text-center text-slate-400">
          Loading order...
        </main>
      </>
    );
  }

  if (!order) return null;

  const currentStageIndex = STAGES.indexOf(order.status);
  const isCancelled = order.status === "cancelled";
  const deliveryPartner = typeof order.deliveryPartner === "object" ? order.deliveryPartner : null;

  return (
    <>
      <CustomerNavbar />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6">
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-xl font-bold text-slate-900">{order.orderNumber}</h1>
          {!isCancelled && !["out_for_delivery", "delivered"].includes(order.status) && (
            <button
              onClick={handleCancel}
              disabled={cancelling}
              className="text-sm text-red-600 font-medium hover:underline disabled:opacity-50"
            >
              {cancelling ? "Cancelling..." : "Cancel Order"}
            </button>
          )}
        </div>
        <p className="text-sm text-slate-500 mb-6">
          {new Date(order.createdAt).toLocaleString("en-IN")}
        </p>

        {/* Status Timeline */}
        {isCancelled ? (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6 text-sm font-medium">
            This order was cancelled.
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6">
            {STAGES.map((stage, idx) => (
              <div key={stage} className="flex items-start gap-3 pb-5 last:pb-0">
                <div className="flex flex-col items-center">
                  {idx <= currentStageIndex ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-300" />
                  )}
                  {idx < STAGES.length - 1 && (
                    <div className={`w-0.5 h-8 ${idx < currentStageIndex ? "bg-emerald-600" : "bg-slate-200"}`} />
                  )}
                </div>
                <span
                  className={`text-sm font-medium capitalize ${
                    idx <= currentStageIndex ? "text-slate-900" : "text-slate-400"
                  }`}
                >
                  {stage.replace(/_/g, " ")}
                </span>
              </div>
            ))}
          </div>
        )}

        {deliveryPartner && (
          <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Delivery Partner</p>
              <p className="font-medium text-slate-900 text-sm">{deliveryPartner.name}</p>
            </div>
            <a href={`tel:${deliveryPartner.phone}`} className="flex items-center gap-1.5 text-sky-600 text-sm font-medium">
              <Phone className="w-4 h-4" /> Call
            </a>
          </div>
        )}

        {/* Items */}
        <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 mb-6">
          {order.items.map((item, i) => (
            <div key={i} className="flex justify-between p-4 text-sm">
              <span>{item.name} × {item.quantity}</span>
              <span className="font-medium">₹{item.price * item.quantity}</span>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6 space-y-2 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span><span>₹{order.pricing.subtotal}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Delivery Fee</span><span>{order.pricing.deliveryFee === 0 ? "FREE" : `₹${order.pricing.deliveryFee}`}</span>
          </div>
          {order.pricing.discount > 0 && (
            <div className="flex justify-between text-emerald-600">
              <span>Discount</span><span>-₹{order.pricing.discount}</span>
            </div>
          )}
          <div className="flex justify-between font-semibold text-slate-900 pt-2 border-t border-slate-100">
            <span>Total ({order.payment.method.toUpperCase()})</span><span>₹{order.pricing.total}</span>
          </div>
        </div>

        {order.status === "delivered" && !order.review && (
          <ReviewForm orderId={order._id} onSubmitted={fetchOrder} />
        )}
        {order.review && (
          <p className="text-sm text-emerald-700 bg-emerald-50 rounded-lg p-3 text-center">
            Thanks for your review!
          </p>
        )}
      </main>
    </>
  );
}

function ReviewForm({ orderId, onSubmitted }: { orderId: string; onSubmitted: () => void }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await api.post("/customer/reviews", { orderId, rating, comment });
      toast.success("Review submitted!");
      onSubmitted();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <h3 className="font-semibold text-slate-900 mb-3">Rate your delivery</h3>
      <div className="flex gap-1 mb-3">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} onClick={() => setRating(n)}>
            <Star className={`w-6 h-6 ${n <= rating ? "fill-amber-500 text-amber-500" : "text-slate-300"}`} />
          </button>
        ))}
      </div>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Optional comment..."
        rows={2}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-sky-500"
      />
      <button
        onClick={handleSubmit}
        disabled={submitting}
        className="w-full py-2 rounded-lg bg-sky-600 text-white text-sm font-medium hover:bg-sky-700 disabled:opacity-60"
      >
        {submitting ? "Submitting..." : "Submit Review"}
      </button>
    </div>
  );
}

export default function OrderTrackPage() {
  return (
    <ProtectedRoute allowedRole="customer">
      <OrderTrackContent />
    </ProtectedRoute>
  );
}
