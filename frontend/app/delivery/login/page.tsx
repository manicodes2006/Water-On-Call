"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Bike } from "lucide-react";
import api, { getErrorMessage } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { ApiResponse, AuthUser } from "@/types";

export default function DeliveryLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post<ApiResponse<AuthUser>>("/auth/delivery/login", { email, password });
      login({ ...res.data.data, role: "delivery" });
      toast.success("Welcome back!");
      router.push("/delivery/dashboard");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-16 bg-gradient-to-b from-amber-50 to-white">
      <div className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
        <div className="flex items-center gap-2 mb-6 justify-center">
          <Bike className="w-7 h-7 text-amber-600" />
          <span className="font-bold text-xl text-slate-900">Delivery Partner</span>
        </div>
        <h1 className="text-xl font-semibold text-slate-900 mb-1">Login</h1>
        <p className="text-sm text-slate-500 mb-6">Accept orders and start delivering.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-amber-600 text-white font-medium text-sm hover:bg-amber-700 transition-colors disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <button
          onClick={() => setShowRegister(!showRegister)}
          className="text-sm text-amber-600 font-medium hover:underline mt-5 block mx-auto"
        >
          New delivery partner? Register here
        </button>

        {showRegister && <DeliveryRegisterInline />}

        <p className="text-xs text-slate-400 mt-4 text-center">
          <Link href="/">← Back to role selection</Link>
        </p>
      </div>
    </main>
  );
}

function DeliveryRegisterInline() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    vehicleType: "bike",
    vehicleNumber: "",
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/auth/delivery/register", form);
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
      <p className="text-sm text-emerald-700 bg-emerald-50 rounded-lg p-3 mt-4">
        Registered! Your account is pending admin approval before you can log in.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 mt-4 pt-4 border-t border-slate-200">
      <input name="name" required placeholder="Full Name" value={form.name} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      <input name="email" type="email" required placeholder="Email" value={form.email} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      <input name="phone" required placeholder="Phone" value={form.phone} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      <input name="password" type="password" required minLength={6} placeholder="Password" value={form.password} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      <select name="vehicleType" value={form.vehicleType} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
        <option value="bike">Bike</option>
        <option value="cycle">Cycle</option>
        <option value="van">Van</option>
        <option value="on_foot">On Foot</option>
      </select>
      <input name="vehicleNumber" placeholder="Vehicle Number (optional)" value={form.vehicleNumber} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      <button
        type="submit"
        disabled={loading}
        className="w-full py-2 rounded-lg bg-amber-600 text-white font-medium text-sm hover:bg-amber-700 disabled:opacity-60"
      >
        {loading ? "Submitting..." : "Submit Registration"}
      </button>
    </form>
  );
}
