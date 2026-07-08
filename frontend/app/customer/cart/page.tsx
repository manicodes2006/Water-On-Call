"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Plus, Minus, MapPin } from "lucide-react";
import toast from "react-hot-toast";
import ProtectedRoute from "@/components/ProtectedRoute";
import CustomerNavbar from "@/components/CustomerNavbar";
import api, { getErrorMessage } from "@/lib/api";
import { useCart } from "@/context/CartContext";
import { ApiResponse, Address, Order } from "@/types";

function CartPageContent() {
  const { items, updateQuantity, removeItem, clearCart, subtotal, vendorId } = useCart();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "wallet">("cod");
  const [placing, setPlacing] = useState(false);
  const router = useRouter();

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get<ApiResponse<Address[]>>("/customer/addresses");
        setAddresses(res.data.data);
        const def = res.data.data.find((a) => a.isDefault);
        if (def) setSelectedAddressId(def._id);
        else if (res.data.data.length > 0) setSelectedAddressId(res.data.data[0]._id);
      } catch (err) {
        toast.error(getErrorMessage(err));
      }
    })();
  }, []);

  const deliveryFee = subtotal >= 300 ? 0 : 30;
  const total = subtotal + deliveryFee;

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      toast.error("Please select or add a delivery address");
      return;
    }
    if (items.length === 0) return;

    setPlacing(true);
    try {
      const res = await api.post<ApiResponse<Order>>("/customer/orders", {
        vendorId,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        addressId: selectedAddressId,
        orderType: "instant",
        couponCode: couponCode || undefined,
        paymentMethod,
      });
      clearCart();
      toast.success("Order placed successfully!");
      router.push(`/customer/orders/${res.data.data._id}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setPlacing(false);
    }
  };

  if (items.length === 0) {
    return (
      <>
        <CustomerNavbar />
        <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-16 text-center">
          <p className="text-slate-400 mb-4">Your cart is empty.</p>
          <button
            onClick={() => router.push("/customer/vendors")}
            className="px-5 py-2 rounded-lg bg-sky-600 text-white text-sm font-medium hover:bg-sky-700"
          >
            Browse Vendors
          </button>
        </main>
      </>
    );
  }

  return (
    <>
      <CustomerNavbar />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-5">Your Cart</h1>

        <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 mb-6">
          {items.map((item) => (
            <div key={item.productId} className="flex items-center justify-between p-4">
              <div>
                <p className="font-medium text-slate-900 text-sm">{item.name}</p>
                <p className="text-xs text-slate-400">₹{item.price} each</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                  className="w-7 h-7 rounded-full border border-slate-300 flex items-center justify-center hover:bg-slate-50"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-sm w-5 text-center">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                  className="w-7 h-7 rounded-full border border-slate-300 flex items-center justify-center hover:bg-slate-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => removeItem(item.productId)}
                  className="text-slate-400 hover:text-red-500 ml-2"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Address */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6">
          <h2 className="font-semibold text-slate-900 mb-3 flex items-center gap-1.5">
            <MapPin className="w-4 h-4" /> Delivery Address
          </h2>
          {addresses.length === 0 && !showAddForm ? (
            <p className="text-sm text-slate-400 mb-3">No saved addresses yet.</p>
          ) : (
            <div className="space-y-2 mb-3">
              {addresses.map((a) => (
                <label
                  key={a._id}
                  className={`flex items-start gap-2 p-3 rounded-lg border cursor-pointer text-sm ${
                    selectedAddressId === a._id ? "border-sky-500 bg-sky-50" : "border-slate-200"
                  }`}
                >
                  <input
                    type="radio"
                    checked={selectedAddressId === a._id}
                    onChange={() => setSelectedAddressId(a._id)}
                    className="mt-1"
                  />
                  <span>
                    <span className="font-medium">{a.label}: </span>
                    {a.line1}, {a.city}, {a.state} - {a.pincode}
                  </span>
                </label>
              ))}
            </div>
          )}

          {showAddForm ? (
            <AddAddressForm
              onAdded={(newAddresses, newId) => {
                setAddresses(newAddresses);
                setSelectedAddressId(newId);
                setShowAddForm(false);
              }}
              onCancel={() => setShowAddForm(false)}
            />
          ) : (
            <button
              onClick={() => setShowAddForm(true)}
              className="text-sm text-sky-600 font-medium hover:underline"
            >
              + Add new address
            </button>
          )}
        </div>

        {/* Coupon + Payment */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700">Coupon Code</label>
            <input
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder="e.g. WELCOME50"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 block mb-2">Payment Method</label>
            <div className="flex gap-3">
              <button
                onClick={() => setPaymentMethod("cod")}
                className={`flex-1 py-2 rounded-lg text-sm font-medium border ${
                  paymentMethod === "cod" ? "border-sky-500 bg-sky-50 text-sky-700" : "border-slate-300 text-slate-600"
                }`}
              >
                Cash on Delivery
              </button>
              <button
                onClick={() => setPaymentMethod("wallet")}
                className={`flex-1 py-2 rounded-lg text-sm font-medium border ${
                  paymentMethod === "wallet" ? "border-sky-500 bg-sky-50 text-sky-700" : "border-slate-300 text-slate-600"
                }`}
              >
                Wallet
              </button>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6 space-y-2 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span>₹{subtotal}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Delivery Fee</span>
            <span>{deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}</span>
          </div>
          <div className="flex justify-between font-semibold text-slate-900 pt-2 border-t border-slate-100">
            <span>Total</span>
            <span>₹{total}</span>
          </div>
        </div>

        <button
          onClick={handlePlaceOrder}
          disabled={placing}
          className="w-full py-3 rounded-lg bg-sky-600 text-white font-medium hover:bg-sky-700 disabled:opacity-60 transition-colors"
        >
          {placing ? "Placing order..." : `Place Order — ₹${total}`}
        </button>
      </main>
    </>
  );
}

function AddAddressForm({
  onAdded,
  onCancel,
}: {
  onAdded: (addresses: Address[], newId: string) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState({ label: "Home", line1: "", city: "", state: "", pincode: "" });
  const [saving, setSaving] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.post<ApiResponse<Address[]>>("/customer/addresses", form);
      const newList = res.data.data;
      onAdded(newList, newList[newList.length - 1]._id);
      toast.success("Address added");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2 mt-3 pt-3 border-t border-slate-100">
      <div className="grid grid-cols-2 gap-2">
        <input name="label" placeholder="Label (Home/Work)" value={form.label} onChange={handleChange} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <input name="pincode" required placeholder="Pincode" value={form.pincode} onChange={handleChange} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </div>
      <input name="line1" required placeholder="Address Line" value={form.line1} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      <div className="grid grid-cols-2 gap-2">
        <input name="city" required placeholder="City" value={form.city} onChange={handleChange} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <input name="state" required placeholder="State" value={form.state} onChange={handleChange} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </div>
      <div className="flex gap-2">
        <button type="submit" disabled={saving} className="flex-1 py-2 rounded-lg bg-sky-600 text-white text-sm font-medium hover:bg-sky-700 disabled:opacity-60">
          {saving ? "Saving..." : "Save Address"}
        </button>
        <button type="button" onClick={onCancel} className="px-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-600 hover:bg-slate-50">
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function CartPage() {
  return (
    <ProtectedRoute allowedRole="customer">
      <CartPageContent />
    </ProtectedRoute>
  );
}
