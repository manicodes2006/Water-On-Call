"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import ProtectedRoute from "@/components/ProtectedRoute";
import VendorNavbar from "@/components/VendorNavbar";
import api, { getErrorMessage } from "@/lib/api";
import { ApiResponse, Product } from "@/types";

const CATEGORIES = ["jar_20l", "bottle_1l", "bottle_500ml", "can_5l", "other"];

function VendorProductsContent() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  const fetchProducts = async () => {
    try {
      const res = await api.get<ApiResponse<Product[]>>("/vendor/products");
      setProducts(res.data.data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    try {
      await api.delete(`/vendor/products/${id}`);
      toast.success("Product deleted");
      fetchProducts();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <>
      <VendorNavbar />
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-6">
        <div className="flex items-center justify-between mb-5">
          <h1 className="text-2xl font-bold text-slate-900">Products</h1>
          <button
            onClick={() => {
              setEditing(null);
              setShowForm(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700"
          >
            <Plus className="w-4 h-4" /> Add Product
          </button>
        </div>

        {loading ? (
          <p className="text-slate-400 text-sm">Loading...</p>
        ) : products.length === 0 ? (
          <p className="text-slate-400 text-sm">No products yet. Add your first one.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((p) => (
              <div key={p._id} className="bg-white rounded-xl border border-slate-200 p-5">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-slate-900">{p.name}</h3>
                    <p className="text-xs text-slate-500">{p.brand}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => { setEditing(p); setShowForm(true); }} className="text-slate-400 hover:text-emerald-600">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(p._id)} className="text-slate-400 hover:text-red-500">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-lg font-bold text-slate-900 mt-2">₹{p.price}</p>
                <p className="text-xs text-slate-400">Stock: {p.stock} · {p.isAvailable ? "Active" : "Inactive"}</p>
              </div>
            ))}
          </div>
        )}

        {showForm && (
          <ProductForm
            product={editing}
            onClose={() => setShowForm(false)}
            onSaved={() => {
              setShowForm(false);
              fetchProducts();
            }}
          />
        )}
      </main>
    </>
  );
}

function ProductForm({
  product,
  onClose,
  onSaved,
}: {
  product: Product | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    name: product?.name || "",
    brand: product?.brand || "",
    category: product?.category || "jar_20l",
    price: product?.price?.toString() || "",
    mrp: product?.mrp?.toString() || "",
    stock: product?.stock?.toString() || "",
    unit: product?.unit || "piece",
    description: product?.description || "",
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
    const payload = {
      ...form,
      price: Number(form.price),
      mrp: form.mrp ? Number(form.mrp) : undefined,
      stock: Number(form.stock),
    };
    try {
      if (product) {
        await api.put(`/vendor/products/${product._id}`, payload);
        toast.success("Product updated");
      } else {
        await api.post("/vendor/products", payload);
        toast.success("Product added");
      }
      onSaved();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-20">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-semibold text-lg text-slate-900">{product ? "Edit Product" : "Add Product"}</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-slate-400" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input name="name" required placeholder="Product Name" value={form.name} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input name="brand" required placeholder="Brand" value={form.brand} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <select name="category" value={form.category} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c.replace(/_/g, " ")}</option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input name="price" type="number" required placeholder="Price (₹)" value={form.price} onChange={handleChange} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input name="mrp" type="number" placeholder="MRP (optional)" value={form.mrp} onChange={handleChange} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input name="stock" type="number" required placeholder="Stock quantity" value={form.stock} onChange={handleChange} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input name="unit" placeholder="Unit (piece)" value={form.unit} onChange={handleChange} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <textarea name="description" placeholder="Description (optional)" value={form.description} onChange={handleChange} rows={2} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <button type="submit" disabled={saving} className="w-full py-2.5 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 disabled:opacity-60">
            {saving ? "Saving..." : "Save Product"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function VendorProductsPage() {
  return (
    <ProtectedRoute allowedRole="vendor">
      <VendorProductsContent />
    </ProtectedRoute>
  );
}
