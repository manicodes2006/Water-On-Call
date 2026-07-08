"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Star, MapPin, Search } from "lucide-react";
import ProtectedRoute from "@/components/ProtectedRoute";
import CustomerNavbar from "@/components/CustomerNavbar";
import api, { getErrorMessage } from "@/lib/api";
import { ApiResponse, Vendor } from "@/types";
import toast from "react-hot-toast";

function VendorsPageContent() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [pincode, setPincode] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchVendors = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (pincode) params.pincode = pincode;
      if (search) params.search = search;
      const res = await api.get<ApiResponse<Vendor[]>>("/customer/vendors", { params });
      setVendors(res.data.data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <CustomerNavbar />
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-1">Water Vendors Near You</h1>
        <p className="text-slate-500 mb-5">Order 20L jars, bottles, and cans from local suppliers.</p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchVendors();
          }}
          className="flex flex-col sm:flex-row gap-3 mb-6"
        >
          <div className="relative flex-1">
            <MapPin className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              placeholder="Pincode (e.g. 110001)"
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search vendor name"
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
          <button type="submit" className="px-5 py-2 rounded-lg bg-sky-600 text-white text-sm font-medium hover:bg-sky-700">
            Search
          </button>
        </form>

        {loading ? (
          <p className="text-slate-400 text-sm">Loading vendors...</p>
        ) : vendors.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <p className="mb-1">No vendors found for this area yet.</p>
            <p className="text-xs">Try searching without a pincode filter, or check back later.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {vendors.map((v) => (
              <Link
                key={v._id}
                href={`/customer/vendors/${v._id}`}
                className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md transition-shadow"
              >
                <h3 className="font-semibold text-slate-900">{v.businessName}</h3>
                <p className="text-sm text-slate-500 mb-2">
                  {v.address?.city}, {v.address?.state}
                </p>
                <div className="flex items-center gap-1 text-sm text-amber-600">
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                  {v.rating?.average?.toFixed(1) || "New"}{" "}
                  <span className="text-slate-400">({v.rating?.count || 0} reviews)</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </>
  );
}

export default function VendorsPage() {
  return (
    <ProtectedRoute allowedRole="customer">
      <VendorsPageContent />
    </ProtectedRoute>
  );
}
