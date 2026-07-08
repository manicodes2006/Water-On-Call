"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ShoppingCart } from "lucide-react";
import toast from "react-hot-toast";
import ProtectedRoute from "@/components/ProtectedRoute";
import CustomerNavbar from "@/components/CustomerNavbar";
import api, { getErrorMessage } from "@/lib/api";
import { useCart } from "@/context/CartContext";
import { ApiResponse, Product } from "@/types";

function VendorProductsContent() {
  const { vendorId } = useParams<{ vendorId: string }>();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get<ApiResponse<Product[]>>(`/customer/vendors/${vendorId}/products`);
        setProducts(res.data.data);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    })();
  }, [vendorId]);

  const handleAdd = (product: Product) => {
    addItem({
      productId: product._id,
      name: product.name,
      price: product.price,
      quantity: 1,
      vendorId: vendorId,
    });
    toast.success(`${product.name} added to cart`);
  };

  return (
    <>
      <CustomerNavbar />
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-5">Products</h1>

        {loading ? (
          <p className="text-slate-400 text-sm">Loading products...</p>
        ) : products.length === 0 ? (
          <p className="text-slate-400 text-sm">This vendor hasn&apos;t added any products yet.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((p) => (
              <div key={p._id} className="bg-white rounded-xl border border-slate-200 p-5">
                <h3 className="font-semibold text-slate-900">{p.name}</h3>
                <p className="text-xs text-slate-500 mb-2">{p.brand}</p>
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="text-lg font-bold text-slate-900">₹{p.price}</span>
                  {p.mrp && p.mrp > p.price && (
                    <span className="text-xs text-slate-400 line-through">₹{p.mrp}</span>
                  )}
                </div>
                <p className="text-xs text-slate-400 mb-3">
                  {p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}
                </p>
                <button
                  onClick={() => handleAdd(p)}
                  disabled={p.stock === 0}
                  className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-sky-600 text-white text-sm font-medium hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 transition-colors"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Add to Cart
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}

export default function VendorProductsPage() {
  return (
    <ProtectedRoute allowedRole="customer">
      <VendorProductsContent />
    </ProtectedRoute>
  );
}
