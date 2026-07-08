"use client";

import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Store } from "lucide-react";
import api, { getErrorMessage } from "@/lib/api";

export default function VendorRegister() {
  const [form, setForm] = useState({
    businessName: "",
    ownerName: "",
    email: "",
    phone: "",
    password: "",
    gstNumber: "",
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/auth/vendor/register", form);
      setSubmitted(true);
      toast.success("Registration submitted!");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <main className="flex-1 flex items-center justify-center px-4 py-16 bg-gradient-to-b from-emerald-50 to-white">
        <div className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center">
          <Store className="w-10 h-10 text-emerald-600 mx-auto mb-4" />
          <h1 className="text-xl font-semibold text-slate-900 mb-2">Registration Submitted</h1>
          <p className="text-sm text-slate-500 mb-6">
            Your vendor account is pending admin approval. You&apos;ll be able to log in once approved.
          </p>
          <Link
            href="/vendor/login"
            className="inline-block py-2.5 px-6 rounded-lg bg-emerald-600 text-white font-medium text-sm hover:bg-emerald-700"
          >
            Go to Login
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-16 bg-gradient-to-b from-emerald-50 to-white">
      <div className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
        <div className="flex items-center gap-2 mb-6 justify-center">
          <Store className="w-7 h-7 text-emerald-600" />
          <span className="font-bold text-xl text-slate-900">Vendor Portal</span>
        </div>
        <h1 className="text-xl font-semibold text-slate-900 mb-1">Register Your Business</h1>
        <p className="text-sm text-slate-500 mb-6">Subject to admin approval before going live.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Business Name" name="businessName" value={form.businessName} onChange={handleChange} placeholder="Sharma Water Supply" />
          <Field label="Owner Name" name="ownerName" value={form.ownerName} onChange={handleChange} placeholder="Ramesh Sharma" />
          <Field label="Email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="business@example.com" />
          <Field label="Phone" name="phone" value={form.phone} onChange={handleChange} placeholder="9876543210" />
          <Field label="GST Number (optional)" name="gstNumber" value={form.gstNumber} onChange={handleChange} placeholder="22AAAAA0000A1Z5" required={false} />
          <Field label="Password" name="password" type="password" value={form.password} onChange={handleChange} placeholder="Min. 6 characters" />

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-emerald-600 text-white font-medium text-sm hover:bg-emerald-700 transition-colors disabled:opacity-60"
          >
            {loading ? "Submitting..." : "Submit Registration"}
          </button>
        </form>

        <p className="text-sm text-slate-500 mt-5 text-center">
          Already registered?{" "}
          <Link href="/vendor/login" className="text-emerald-600 font-medium hover:underline">
            Login
          </Link>
        </p>
        <p className="text-xs text-slate-400 mt-4 text-center">
          <Link href="/">← Back to role selection</Link>
        </p>
      </div>
    </main>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder,
  required = true,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="text-sm font-medium text-slate-700">{label}</label>
      <input
        type={type}
        name={name}
        required={required}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        minLength={type === "password" ? 6 : undefined}
        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
      />
    </div>
  );
}
