"use client";

import { useEffect, useState } from "react";
import { CheckCircle, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminNavbar from "@/components/AdminNavbar";
import api, { getErrorMessage } from "@/lib/api";
import { ApiResponse } from "@/types";

interface DeliveryPartner {
  _id: string;
  name: string;
  email: string;
  phone: string;
  vehicleType: string;
  status: string;
}

const statusColors: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-emerald-100 text-emerald-700",
  rejected: "bg-red-100 text-red-700",
  suspended: "bg-slate-200 text-slate-600",
};

function AdminDeliveryPartnersContent() {
  const [partners, setPartners] = useState<DeliveryPartner[]>([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [actingOn, setActingOn] = useState<string | null>(null);

  const fetchPartners = async () => {
    setLoading(true);
    try {
      const params = filter ? { status: filter } : {};
      const res = await api.get<ApiResponse<DeliveryPartner[]>>("/admin/delivery-partners", { params });
      setPartners(res.data.data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPartners();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const handleAction = async (partnerId: string, action: "approve" | "reject") => {
    setActingOn(partnerId);
    try {
      await api.patch(`/admin/delivery-partners/${partnerId}/${action}`);
      toast.success(`Delivery partner ${action}d`);
      fetchPartners();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActingOn(null);
    }
  };

  return (
    <>
      <AdminNavbar />
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-4">Delivery Partner Management</h1>

        <div className="flex gap-2 mb-5">
          {["", "pending", "approved", "rejected"].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                filter === s ? "bg-slate-800 text-white" : "bg-white border border-slate-200 text-slate-600"
              }`}
            >
              {s === "" ? "All" : s}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-slate-400 text-sm">Loading...</p>
        ) : partners.length === 0 ? (
          <p className="text-slate-400 text-sm">No delivery partners found.</p>
        ) : (
          <div className="space-y-3">
            {partners.map((p) => (
              <div key={p._id} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between flex-wrap gap-3">
                <div>
                  <p className="font-medium text-sm text-slate-900">{p.name}</p>
                  <p className="text-xs text-slate-500">{p.phone} · {p.vehicleType}</p>
                  <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[p.status]}`}>
                    {p.status}
                  </span>
                </div>
                {p.status === "pending" && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAction(p._id, "approve")}
                      disabled={actingOn === p._id}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 disabled:opacity-60"
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      onClick={() => handleAction(p._id, "reject")}
                      disabled={actingOn === p._id}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-100 text-red-700 text-xs font-medium hover:bg-red-200 disabled:opacity-60"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}

export default function AdminDeliveryPartnersPage() {
  return (
    <ProtectedRoute allowedRole="admin">
      <AdminDeliveryPartnersContent />
    </ProtectedRoute>
  );
}
