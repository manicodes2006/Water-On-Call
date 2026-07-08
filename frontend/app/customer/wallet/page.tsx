"use client";

import { useEffect, useState } from "react";
import { Wallet as WalletIcon, ArrowDownCircle, ArrowUpCircle } from "lucide-react";
import toast from "react-hot-toast";
import ProtectedRoute from "@/components/ProtectedRoute";
import CustomerNavbar from "@/components/CustomerNavbar";
import api, { getErrorMessage } from "@/lib/api";
import { ApiResponse, Wallet } from "@/types";

function WalletPageContent() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  const fetchWallet = async () => {
    try {
      const res = await api.get<ApiResponse<Wallet>>("/customer/wallet");
      setWallet(res.data.data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWallet();
  }, []);

  const handleAddMoney = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = Number(amount);
    if (!value || value <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    setAdding(true);
    try {
      await api.post("/customer/wallet/add", { amount: value });
      toast.success(`₹${value} added to wallet`);
      setAmount("");
      fetchWallet();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setAdding(false);
    }
  };

  return (
    <>
      <CustomerNavbar />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-5">My Wallet</h1>

        <div className="bg-gradient-to-br from-sky-600 to-sky-700 rounded-2xl p-6 text-white mb-6">
          <div className="flex items-center gap-2 mb-2 opacity-90">
            <WalletIcon className="w-5 h-5" />
            <span className="text-sm">Available Balance</span>
          </div>
          <p className="text-3xl font-bold">
            {loading ? "..." : `₹${wallet?.balance.toFixed(2) || 0}`}
          </p>
        </div>

        <form onSubmit={handleAddMoney} className="bg-white rounded-xl border border-slate-200 p-5 mb-6 flex gap-3">
          <input
            type="number"
            min="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Amount to add"
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
          <button
            type="submit"
            disabled={adding}
            className="px-5 py-2 rounded-lg bg-sky-600 text-white text-sm font-medium hover:bg-sky-700 disabled:opacity-60"
          >
            {adding ? "Adding..." : "Add Money"}
          </button>
        </form>

        <h2 className="font-semibold text-slate-900 mb-3">Transaction History</h2>
        <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
          {!wallet || wallet.transactions.length === 0 ? (
            <p className="text-sm text-slate-400 p-4">No transactions yet.</p>
          ) : (
            [...wallet.transactions].reverse().map((t, i) => (
              <div key={i} className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  {t.type === "credit" ? (
                    <ArrowDownCircle className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <ArrowUpCircle className="w-5 h-5 text-red-500" />
                  )}
                  <div>
                    <p className="text-sm font-medium text-slate-900">{t.reason}</p>
                    <p className="text-xs text-slate-400">
                      {new Date(t.createdAt).toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
                <span className={`font-semibold text-sm ${t.type === "credit" ? "text-emerald-600" : "text-red-500"}`}>
                  {t.type === "credit" ? "+" : "-"}₹{t.amount}
                </span>
              </div>
            ))
          )}
        </div>
      </main>
    </>
  );
}

export default function WalletPage() {
  return (
    <ProtectedRoute allowedRole="customer">
      <WalletPageContent />
    </ProtectedRoute>
  );
}
