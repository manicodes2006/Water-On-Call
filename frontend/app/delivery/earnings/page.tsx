"use client";

import { useEffect, useState } from "react";
import { IndianRupee, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";
import ProtectedRoute from "@/components/ProtectedRoute";
import DeliveryNavbar from "@/components/DeliveryNavbar";
import api, { getErrorMessage } from "@/lib/api";
import { ApiResponse } from "@/types";

interface Earnings {
  totalEarned: number;
  availableBalance: number;
  withdrawn: number;
}

function DeliveryEarningsContent() {
  const [earnings, setEarnings] = useState<Earnings | null>(null);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get<ApiResponse<Earnings>>("/delivery/earnings");
        setEarnings(res.data.data);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const markAttendance = async (status: "present" | "absent") => {
    setMarking(true);
    try {
      await api.post("/delivery/attendance", { status });
      toast.success(`Marked ${status} for today`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setMarking(false);
    }
  };

  return (
    <>
      <DeliveryNavbar />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-5">Earnings</h1>

        {loading ? (
          <p className="text-slate-400 text-sm">Loading...</p>
        ) : (
          <div className="grid grid-cols-3 gap-3 mb-8">
            <EarningCard label="Total Earned" value={earnings?.totalEarned ?? 0} />
            <EarningCard label="Available" value={earnings?.availableBalance ?? 0} highlight />
            <EarningCard label="Withdrawn" value={earnings?.withdrawn ?? 0} />
          </div>
        )}

        <h2 className="font-semibold text-slate-900 mb-3">Daily Attendance</h2>
        <div className="bg-white rounded-xl border border-slate-200 p-5 flex gap-3">
          <button
            onClick={() => markAttendance("present")}
            disabled={marking}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 disabled:opacity-60"
          >
            <CheckCircle className="w-4 h-4" /> Mark Present
          </button>
          <button
            onClick={() => markAttendance("absent")}
            disabled={marking}
            className="flex-1 py-2.5 rounded-lg border border-slate-300 text-slate-600 text-sm font-medium hover:bg-slate-50 disabled:opacity-60"
          >
            Mark Absent
          </button>
        </div>
      </main>
    </>
  );
}

function EarningCard({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className={`rounded-xl border p-4 ${highlight ? "bg-amber-600 border-amber-600 text-white" : "bg-white border-slate-200"}`}>
      <div className={`flex items-center gap-1 text-xs mb-1 ${highlight ? "text-amber-100" : "text-slate-400"}`}>
        <IndianRupee className="w-3 h-3" /> {label}
      </div>
      <p className="text-lg font-bold">₹{value.toFixed(2)}</p>
    </div>
  );
}

export default function DeliveryEarningsPage() {
  return (
    <ProtectedRoute allowedRole="delivery">
      <DeliveryEarningsContent />
    </ProtectedRoute>
  );
}
