"use client";

import { useEffect, useState } from "react";
import { IndianRupee } from "lucide-react";
import toast from "react-hot-toast";
import ProtectedRoute from "@/components/ProtectedRoute";
import VendorNavbar from "@/components/VendorNavbar";
import api, { getErrorMessage } from "@/lib/api";
import { ApiResponse } from "@/types";

interface Earnings {
  totalEarned: number;
  availableBalance: number;
  withdrawn: number;
}

function VendorEarningsContent() {
  const [earnings, setEarnings] = useState<Earnings | null>(null);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [withdrawing, setWithdrawing] = useState(false);

  const fetchEarnings = async () => {
    try {
      const res = await api.get<ApiResponse<Earnings>>("/vendor/earnings");
      setEarnings(res.data.data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEarnings();
  }, []);

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = Number(amount);
    if (!value || value <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    setWithdrawing(true);
    try {
      await api.post("/vendor/earnings/withdraw", { amount: value });
      toast.success("Withdrawal request submitted");
      setAmount("");
      fetchEarnings();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setWithdrawing(false);
    }
  };

  return (
    <>
      <VendorNavbar />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-5">Earnings</h1>

        {loading ? (
          <p className="text-slate-400 text-sm">Loading...</p>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-3 mb-6">
              <EarningCard label="Total Earned" value={earnings?.totalEarned ?? 0} />
              <EarningCard label="Available" value={earnings?.availableBalance ?? 0} highlight />
              <EarningCard label="Withdrawn" value={earnings?.withdrawn ?? 0} />
            </div>

            <form onSubmit={handleWithdraw} className="bg-white rounded-xl border border-slate-200 p-5 flex gap-3">
              <input
                type="number"
                min="1"
                max={earnings?.availableBalance}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Withdrawal amount"
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="submit"
                disabled={withdrawing}
                className="px-5 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 disabled:opacity-60"
              >
                {withdrawing ? "Processing..." : "Request Withdrawal"}
              </button>
            </form>
          </>
        )}
      </main>
    </>
  );
}

function EarningCard({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className={`rounded-xl border p-4 ${highlight ? "bg-emerald-600 border-emerald-600 text-white" : "bg-white border-slate-200"}`}>
      <div className={`flex items-center gap-1 text-xs mb-1 ${highlight ? "text-emerald-100" : "text-slate-400"}`}>
        <IndianRupee className="w-3 h-3" /> {label}
      </div>
      <p className="text-lg font-bold">₹{value.toFixed(2)}</p>
    </div>
  );
}

export default function VendorEarningsPage() {
  return (
    <ProtectedRoute allowedRole="vendor">
      <VendorEarningsContent />
    </ProtectedRoute>
  );
}
