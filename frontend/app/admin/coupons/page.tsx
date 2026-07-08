"use client";

import { useEffect, useState } from "react";
import { Plus, X, ToggleLeft, ToggleRight } from "lucide-react";
import toast from "react-hot-toast";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminNavbar from "@/components/AdminNavbar";
import api, { getErrorMessage } from "@/lib/api";
import { ApiResponse } from "@/types";

interface Coupon {
  _id: string;
  code: string;
  description?: string;
  discountType: "flat" | "percentage";
  discountValue: number;
  minOrderValue: number;
  validTill: string;
  isActive: boolean;
  totalRedemptions: number;
}

function AdminCouponsContent() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const fetchCoupons = async () => {
    try {
      const res = await api.get<ApiResponse<Coupon[]>>("/admin/coupons");
      setCoupons(res.data.data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const toggleCoupon = async (id: string) => {
    try {
      await api.patch(`/admin/coupons/${id}/toggle`);
      fetchCoupons();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <>
      <AdminNavbar />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-6">
        <div className="flex items-center justify-between mb-5">
          <h1 className="text-2xl font-bold text-slate-900">Coupons</h1>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-800 text-white text-sm font-medium hover:bg-slate-900"
          >
            <Plus className="w-4 h-4" /> New Coupon
          </button>
        </div>

        {loading ? (
          <p className="text-slate-400 text-sm">Loading...</p>
        ) : coupons.length === 0 ? (
          <p className="text-slate-400 text-sm">No coupons created yet.</p>
        ) : (
          <div className="space-y-3">
            {coupons.map((c) => (
              <div key={c._id} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between">
                <div>
                  <p className="font-mono font-semibold text-slate-900">{c.code}</p>
                  <p className="text-xs text-slate-500">
                    {c.discountType === "flat" ? `₹${c.discountValue} off` : `${c.discountValue}% off`} · Min order ₹{c.minOrderValue} · {c.totalRedemptions} used
                  </p>
                  <p className="text-xs text-slate-400">Valid till {new Date(c.validTill).toLocaleDateString("en-IN")}</p>
                </div>
                <button onClick={() => toggleCoupon(c._id)}>
                  {c.isActive ? (
                    <ToggleRight className="w-8 h-8 text-emerald-600" />
                  ) : (
                    <ToggleLeft className="w-8 h-8 text-slate-300" />
                  )}
                </button>
              </div>
            ))}
          </div>
        )}

        {showForm && (
          <CouponForm
            onClose={() => setShowForm(false)}
            onSaved={() => {
              setShowForm(false);
              fetchCoupons();
            }}
          />
        )}
      </main>
    </>
  );
}

function CouponForm({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    code: "",
    description: "",
    discountType: "flat",
    discountValue: "",
    minOrderValue: "0",
    usageLimit: "1",
    validTill: "",
  });
  const [saving, setSaving] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/admin/coupons", {
        ...form,
        discountValue: Number(form.discountValue),
        minOrderValue: Number(form.minOrderValue),
        usageLimit: Number(form.usageLimit),
      });
      toast.success("Coupon created");
      onSaved();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-20">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-semibold text-lg text-slate-900">New Coupon</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-slate-400" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input name="code" required placeholder="Coupon Code (e.g. WELCOME50)" value={form.code} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase" />
          <input name="description" placeholder="Description" value={form.description} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <div className="grid grid-cols-2 gap-2">
            <select name="discountType" value={form.discountType} onChange={handleChange} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <option value="flat">Flat (₹)</option>
              <option value="percentage">Percentage (%)</option>
            </select>
            <input name="discountValue" type="number" required placeholder="Value" value={form.discountValue} onChange={handleChange} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input name="minOrderValue" type="number" placeholder="Min order value" value={form.minOrderValue} onChange={handleChange} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input name="usageLimit" type="number" placeholder="Usage limit/user" value={form.usageLimit} onChange={handleChange} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="text-xs text-slate-500">Valid Till</label>
            <input name="validTill" type="date" required value={form.validTill} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <button type="submit" disabled={saving} className="w-full py-2.5 rounded-lg bg-slate-800 text-white text-sm font-medium hover:bg-slate-900 disabled:opacity-60">
            {saving ? "Creating..." : "Create Coupon"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function AdminCouponsPage() {
  return (
    <ProtectedRoute allowedRole="admin">
      <AdminCouponsContent />
    </ProtectedRoute>
  );
}
