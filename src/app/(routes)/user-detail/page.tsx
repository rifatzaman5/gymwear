"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Header } from "./components/Header";
import { Tabs } from "./components/Tabs";
import { ProfileSection } from "./components/ProfileSection";
import { OrdersSection } from "./components/OrdersSection";
import { StatsSection } from "./components/StatsSection";
import { getCurrentUser, UserPayload } from "@/helper/helper";

interface Address {
  id: string;
  type: "home" | "work" | "other";
  name: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefault: boolean;
}

interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: "male" | "female" | "other";
  profileImage: string;
  joinedDate: string;
  totalOrders: number;
  totalSpent: number;
  loyaltyPoints: number;
}

interface OrderItem {
  id: string;
  name: string;
  brand: string;
  image: string;
  color: string;
  size: string;
  quantity: number;
  price: number;
  originalPrice: number;
}

type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "returned";

interface Order {
  id: string;
  orderNumber: string;
  date: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  discount: number;
  total: number;
  shippingAddress: Address;
  trackingNumber?: string;
  estimatedDelivery?: string;
  deliveredDate?: string;
}

const statusStyles: Record<OrderStatus, string> = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  confirmed: "bg-blue-100 text-blue-800 border-blue-200",
  processing: "bg-purple-100 text-purple-800 border-purple-200",
  shipped: "bg-indigo-100 text-indigo-800 border-indigo-200",
  delivered: "bg-green-100 text-green-800 border-green-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
  returned: "bg-gray-100 text-gray-800 border-gray-200",
};

const UserProfilePage: React.FC = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"profile" | "orders">("profile");
  const [isEditing, setIsEditing] = useState(false);
  const [orderFilter, setOrderFilter] = useState("all");
  const [toast, setToast] = useState<{ show: boolean; msg: string; type: "success" | "error" | "info" }>({
    show: false,
    msg: "",
    type: "success",
  });

  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    const u = getCurrentUser() as UserPayload | null;
    if (!u) {
      router.replace("/authentication");
      return;
    }
    // Populate user profile from token and sensible defaults for demo fields
    setUserProfile({
      id: u.id,
      firstName: u.firstName,
      lastName: u.lastName,
      email: u.email,
      phone: "",
      dateOfBirth: "",
      gender: "other",
      profileImage: "/images/gym1.svg",
      joinedDate: new Date().toISOString().slice(0, 10),
      totalOrders: 0,
      totalSpent: 0,
      loyaltyPoints: 0,
    });
  }, [router]);

  const [orders] = useState<Order[]>([
    {
      id: "order1",
      orderNumber: "CRC-2024-001",
      date: "2024-08-10",
      status: "delivered",
      items: [
        {
          id: "item1",
          name: "WORDMARK CREW SOCKS 3 PACK",
          brand: "CRE CUT",
          image: "/images/gym-2.jpg",
          color: "Pearl White",
          size: "M",
          quantity: 1,
          price: 21600,
          originalPrice: 24000,
        },
        {
          id: "item2",
          name: "COMPRESSION LEGGINGS",
          brand: "CRE CUT",
          image: "/images/gym-3.jpg",
          color: "Charcoal Grey",
          size: "L",
          quantity: 2,
          price: 4299,
          originalPrice: 4999,
        },
      ],
      subtotal: 30198,
      shipping: 0,
      tax: 3020,
      discount: 2400,
      total: 30818,
      shippingAddress: {
        id: "addr1",
        type: "home",
        name: "Sarah Ahmed",
        street: "123 Model Town, Block A",
        city: "Lahore",
        state: "Punjab",
        zipCode: "54000",
        country: "Pakistan",
        isDefault: true,
      },
      trackingNumber: "TRK123456789",
      deliveredDate: "2024-08-13",
    },
    {
      id: "order2",
      orderNumber: "CRC-2024-002",
      date: "2024-08-12",
      status: "shipped",
      items: [
        {
          id: "item3",
          name: "PERFORMANCE ZIP HOODIE",
          brand: "CRE CUT",
          image: "/images/gym-5.jpg",
          color: "Heather Grey",
          size: "L",
          quantity: 1,
          price: 5999,
          originalPrice: 6999,
        },
      ],
      subtotal: 5999,
      shipping: 250,
      tax: 600,
      discount: 1000,
      total: 5849,
      shippingAddress: {
        id: "addr1",
        type: "home",
        name: "Sarah Ahmed",
        street: "123 Model Town, Block A",
        city: "Lahore",
        state: "Punjab",
        zipCode: "54000",
        country: "Pakistan",
        isDefault: true,
      },
      trackingNumber: "TRK987654321",
      estimatedDelivery: "2024-08-16",
    },
  ]);

  const showToast = (msg: string, type: "success" | "error" | "info" = "success") => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: "", type }), 2500);
  };

  const filteredOrders =
    orderFilter === "all"
      ? orders
      : orders.filter((o) => o.status === (orderFilter as OrderStatus));

  // Field moved into ProfileSection component

  if (!userProfile) return null;

  return (
    <main className="pt-20 bg-white">
      <style jsx global>{`
        :root {
          --color-primary: #bee304;
        }
        .text-primary { color: var(--color-primary); }
        .bg-primary { background-color: var(--color-primary); }
        .border-primary { border-color: var(--color-primary); }
      `}</style>

      {toast.show && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow ${
            toast.type === "success"
              ? "bg-green-50 text-gray-800 border-l-4 border-primary"
              : toast.type === "error"
              ? "bg-red-50 text-red-700 border-l-4 border-red-500"
              : "bg-blue-50 text-blue-700 border-l-4 border-blue-500"
          }`}
        >
          <div className="flex items-center">
            <span className="font-medium">{toast.msg}</span>
            <button
              onClick={() => setToast({ show: false, msg: "", type: toast.type })}
              className="ml-3 text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <section className="px-4 sm:px-6 lg:px-8 xl:px-20 py-8 sm:py-12">
        {/* Header */}
        <Header userProfile={userProfile} />

        {/* Tabs */}
        <Tabs activeTab={activeTab} onChange={setActiveTab} />

        {/* Profile */}
        {activeTab === "profile" && (
          <ProfileSection<UserProfile>
            userProfile={userProfile}
            isEditing={isEditing}
            setIsEditing={setIsEditing}
            setUserProfile={setUserProfile as React.Dispatch<React.SetStateAction<UserProfile>>}
            showToast={showToast}
          />
        )}

        {/* Orders */}
        {activeTab === "orders" && (
          <OrdersSection
            filteredOrders={filteredOrders}
            orderFilter={orderFilter}
            setOrderFilter={setOrderFilter}
            statusStyles={statusStyles}
          />
        )}
      </section>

      {/* Stats */}
      <StatsSection
        joinedDate={userProfile.joinedDate}
        totalOrders={userProfile.totalOrders}
        totalSpent={userProfile.totalSpent}
        loyaltyPoints={userProfile.loyaltyPoints}
      />
    </main>
  );
};

export default UserProfilePage;