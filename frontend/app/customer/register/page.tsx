"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Droplets } from "lucide-react";
import api, { getErrorMessage } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { ApiResponse, AuthUser } from "@/types";

export default function CustomerRegister() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post<ApiResponse<AuthUser>>("/auth/customer/register", form);
      login({ ...res.data.data, role: "customer" });
      toast.success("Account created!");
      router.push("/customer/vendors");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-16 bg-gradient-to-b from-sky-50 to-white">
      <div className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
        <div className="flex items-center gap-2 mb-6 justify-center">
          <Droplets className="w-7 h-7 text-sky-600" />
          <span className="font-bold text-xl text-slate-900">Water On Call</span>
        </div>
        <h1 className="text-xl font-semibold text-slate-900 mb-1">Create Customer Account</h1>
        <p className="text-sm text-slate-500 mb-6">It takes less than a minute.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Full Name" name="name" value={form.name} onChange={handleChange} placeholder="Manish Kumar" />
          <Field label="Email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@example.com" />
          <Field label="Phone" name="phone" value={form.phone} onChange={handleChange} placeholder="9876543210" />
          <Field label="Password" name="password" type="password" value={form.password} onChange={handleChange} placeholder="Min. 6 characters" />

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-sky-600 text-white font-medium text-sm hover:bg-sky-700 transition-colors disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="text-sm text-slate-500 mt-5 text-center">
          Already have an account?{" "}
          <Link href="/customer/login" className="text-sky-600 font-medium hover:underline">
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
}: {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="text-sm font-medium text-slate-700">{label}</label>
      <input
        type={type}
        name={name}
        required
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        minLength={type === "password" ? 6 : undefined}
        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
      />
    </div>
  );
}
