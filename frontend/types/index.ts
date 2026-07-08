export type Role = "customer" | "vendor" | "delivery" | "admin";

export interface Address {
  _id: string;
  label: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  lat?: number;
  lng?: number;
  isDefault: boolean;
}

export interface WalletTransaction {
  type: "credit" | "debit";
  amount: number;
  reason: string;
  createdAt: string;
}

export interface Wallet {
  balance: number;
  transactions: WalletTransaction[];
}

export interface AuthUser {
  _id: string;
  name?: string;
  businessName?: string;
  email: string;
  phone?: string;
  role: Role;
  status?: string;
  token: string;
}

export interface Vendor {
  _id: string;
  businessName: string;
  ownerName?: string;
  email?: string;
  address?: {
    line1?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  serviceAreas?: string[];
  rating: { average: number; count: number };
  commissionRate?: number;
  status?: string;
  earnings?: { totalEarned: number; availableBalance: number; withdrawn: number };
}

export interface Product {
  _id: string;
  vendor: string | Vendor;
  name: string;
  brand: string;
  category: string;
  price: number;
  mrp?: number;
  stock: number;
  unit: string;
  image?: string;
  isAvailable: boolean;
  description?: string;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  vendorId: string;
}

export interface OrderItem {
  product: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  customer: string | { _id: string; name: string; phone: string };
  vendor: string | { _id: string; businessName: string };
  deliveryPartner?: string | { _id: string; name: string; phone: string; currentLocation?: { lat: number; lng: number } };
  items: OrderItem[];
  deliveryAddress: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  pricing: {
    subtotal: number;
    deliveryFee: number;
    discount: number;
    total: number;
  };
  orderType: "instant" | "scheduled" | "subscription";
  scheduledFor?: string;
  payment: {
    method: "cod" | "razorpay" | "wallet";
    status: "pending" | "paid" | "failed" | "refunded";
  };
  status:
    | "placed"
    | "confirmed"
    | "preparing"
    | "out_for_delivery"
    | "delivered"
    | "cancelled";
  statusHistory: { status: string; changedAt: string; note?: string }[];
  review?: string;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  count?: number;
  data: T;
}
