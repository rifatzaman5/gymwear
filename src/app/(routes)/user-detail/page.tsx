"use client";

import React, { useState } from "react";
import Link from "next/link";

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
  const [activeTab, setActiveTab] = useState<"profile" | "orders">("profile");
  const [isEditing, setIsEditing] = useState(false);
  const [orderFilter, setOrderFilter] = useState("all");
  const [toast, setToast] = useState<{ show: boolean; msg: string; type: "success" | "error" | "info" }>({
    show: false,
    msg: "",
    type: "success",
  });

  const [userProfile, setUserProfile] = useState<UserProfile>({
    id: "user123",
    firstName: "Sarah",
    lastName: "Ahmed",
    email: "sarah.ahmed@email.com",
    phone: "+92 300 1234567",
    dateOfBirth: "1992-05-15",
    gender: "female",
    profileImage: "/images/gym1.svg",
    joinedDate: "2023-01-15",
    totalOrders: 24,
    totalSpent: 185600,
    loyaltyPoints: 2340,
  });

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

  const Field = ({
    label,
    value,
    onChange,
    type = "text",
    editing,
  }: {
    label: string;
    value: string;
    onChange?: (v: string) => void;
    type?: string;
    editing?: boolean;
  }) => (
    <div>
      <label className="block text-sm font-semibold text-gray-900 mb-2">{label}</label>
      {editing ? (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:border-primary"
        />
      ) : (
        <div className="w-full border-2 border-gray-100 rounded-lg px-4 py-3 bg-gray-50 text-gray-900">
          {value}
        </div>
      )}
    </div>
  );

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
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-8">
          <div className="flex items-start gap-5 w-full">
            <div className="relative shrink-0">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-4 border-primary">
                <img
                  src={userProfile.profileImage}
                  alt="Profile"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const t = e.currentTarget as HTMLImageElement;
                    t.src = "https://via.placeholder.com/96x96/bee304/000000?text=SA";
                  }}
                />
              </div>
            </div>
            <div className="flex-1">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-black">
                {userProfile.firstName} {userProfile.lastName}
              </h1>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-gray-600">
                <span className="flex items-center">
                  <i className="fas fa-envelope mr-2" />
                  {userProfile.email}
                </span>
                <span className="hidden sm:block w-1 h-1 bg-gray-300 rounded-full" />
                <span className="flex items-center">
                  <i className="fas fa-phone mr-2" />
                  {userProfile.phone}
                </span>
              </div>

              <div className="flex gap-6 mt-4">
                <div className="text-center">
                  <div className="text-xl sm:text-2xl font-bold text-black">
                    {userProfile.totalOrders}
                  </div>
                  <div className="text-xs text-gray-500">Orders</div>
                </div>
                <div className="text-center">
                  <div className="text-xl sm:text-2xl font-bold text-black">
                    Rs {userProfile.totalSpent.toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-500">Total Spent</div>
                </div>
                <div className="text-center">
                  <div className="text-xl sm:text-2xl font-bold text-primary">
                    {userProfile.loyaltyPoints}
                  </div>
                  <div className="text-xs text-gray-500">Points</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-8 overflow-x-auto">
          <nav className="flex gap-6 min-w-max">
            {[
              { key: "profile", label: "Profile", icon: "fas fa-user" },
              { key: "orders", label: "Orders", icon: "fas fa-shopping-bag" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`flex items-center gap-2 py-3 px-1 border-b-2 text-sm ${
                  activeTab === tab.key
                    ? "border-primary text-primary"
                    : "border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300"
                }`}
              >
                <i className={tab.icon} /> {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Profile */}
        {activeTab === "profile" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-bold text-black">Personal Info</h2>
              <div className="flex items-center gap-3">
                <Link
                  href="/user-detail"
                  className="px-4 py-2 border-2 border-gray-300 rounded-lg hover:border-gray-400"
                >
                  View full profile
                </Link>
                <button
                  onClick={() => setIsEditing((s) => !s)}
                  className="px-4 py-2 border-2 border-primary text-primary font-semibold rounded-lg hover:bg-primary hover:text-black"
                >
                  <i className={`fas ${isEditing ? "fa-times" : "fa-edit"} mr-2`} />
                  {isEditing ? "Cancel" : "Edit"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Field
                label="First Name"
                value={userProfile.firstName}
                editing={isEditing}
                onChange={(v) => setUserProfile({ ...userProfile, firstName: v })}
              />
              <Field
                label="Last Name"
                value={userProfile.lastName}
                editing={isEditing}
                onChange={(v) => setUserProfile({ ...userProfile, lastName: v })}
              />
              <Field
                label="Email"
                value={userProfile.email}
                editing={isEditing}
                onChange={(v) => setUserProfile({ ...userProfile, email: v })}
                type="email"
              />
              <Field
                label="Phone"
                value={userProfile.phone}
                editing={isEditing}
                onChange={(v) => setUserProfile({ ...userProfile, phone: v })}
                type="tel"
              />
              <Field
                label="Date of Birth"
                value={
                  isEditing
                    ? userProfile.dateOfBirth
                    : new Date(userProfile.dateOfBirth).toLocaleDateString()
                }
                editing={isEditing}
                onChange={(v) => setUserProfile({ ...userProfile, dateOfBirth: v })}
                type={isEditing ? "date" : "text"}
              />
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">Gender</label>
                {isEditing ? (
                  <select
                    value={userProfile.gender}
                    onChange={(e) =>
                      setUserProfile({ ...userProfile, gender: e.target.value as any })
                    }
                    className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:border-primary"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                ) : (
                  <div className="w-full border-2 border-gray-100 rounded-lg px-4 py-3 bg-gray-50 text-gray-900 capitalize">
                    {userProfile.gender}
                  </div>
                )}
              </div>
            </div>

            {isEditing && (
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-5 py-3 border-2 border-gray-300 rounded-lg hover:border-gray-400"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false);
                    showToast("Profile updated successfully", "success");
                  }}
                  className="px-5 py-3 bg-primary text-black font-semibold rounded-lg hover:opacity-90"
                >
                  <i className="fas fa-save mr-2" />
                  Save
                </button>
              </div>
            )}
          </div>
        )}

        {/* Orders */}
        {activeTab === "orders" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-bold text-black">Order History</h2>
              <div className="relative">
                <select
                  value={orderFilter}
                  onChange={(e) => setOrderFilter(e.target.value)}
                  className="appearance-none bg-white border-2 border-gray-200 rounded-lg px-4 py-2 pr-10 focus:outline-none focus:border-primary"
                >
                  {["all", "pending", "confirmed", "processing", "shipped", "delivered", "cancelled"].map((s) => (
                    <option key={s} value={s}>
                      {s[0].toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </select>
                <i className="fas fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
              </div>
            </div>

            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="bg-white border-2 border-gray-200 rounded-xl p-4 hover:border-primary transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-bold text-black">#{order.orderNumber}</h3>
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${statusStyles[order.status]}`}>
                      {order.status[0].toUpperCase() + order.status.slice(1)}
                    </span>
                  </div>
                  <div className="text-sm text-gray-500">
                    <i className="fas fa-calendar mr-2" />
                    {new Date(order.date).toLocaleDateString()}
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-3">
                      <Link href="/product-detail" className="block">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-12 rounded-lg object-cover"
                          onError={(e) => {
                            const t = e.currentTarget as HTMLImageElement;
                            t.src = "images/gym-3.svg";
                          }}
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <Link href="/product-detail" className="font-semibold text-gray-900 text-sm truncate hover:underline">
                            {item.name}
                          </Link>
                          <span className="text-sm font-bold text-black">
                            Rs {item.price.toLocaleString()}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500">
                          {item.color} • {item.size} • Qty: {item.quantity}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-left">
                    <div className="text-lg font-bold text-black">
                      Total: Rs {order.total.toLocaleString()}
                    </div>
                    {!!order.discount && (
                      <div className="text-sm text-primary">Saved Rs {order.discount.toLocaleString()}</div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={{ pathname: "/order-detail", query: { id: order.id } }}
                      className="px-3 py-2 border-2 border-gray-300 rounded-lg hover:border-primary hover:text-primary text-sm"
                    >
                      <i className="fas fa-eye mr-2" />
                      Details
                    </Link>
                    {order.status === "delivered" && (
                      <Link href="/cart" className="px-3 py-2 bg-primary text-black rounded-lg text-sm hover:opacity-90">
                        <i className="fas fa-redo mr-2" />
                        Reorder
                      </Link>
                    )}
                  </div>
                </div>

                <div className="mt-2 text-sm text-gray-500">
                  {order.estimatedDelivery && (
                    <span className="mr-4">
                      <i className="fas fa-clock mr-2" />
                      Est: {new Date(order.estimatedDelivery).toLocaleDateString()}
                    </span>
                  )}
                  {order.deliveredDate && (
                    <span className="text-green-600">
                      <i className="fas fa-check mr-2" />
                      Delivered: {new Date(order.deliveredDate).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            ))}

            {filteredOrders.length === 0 && (
              <div className="text-center py-14">
                <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                  <i className="fas fa-shopping-bag text-4xl text-gray-300" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No orders found</h3>
                <p className="text-gray-500 mb-6">
                  {orderFilter === "all"
                    ? "You haven't placed any orders yet"
                    : "No orders match your current filter"}
                </p>
                <div className="flex justify-center gap-3">
                  {orderFilter !== "all" && (
                    <button
                      onClick={() => setOrderFilter("all")}
                      className="px-5 py-3 border-2 border-primary text-primary rounded-lg hover:bg-primary hover:text-black"
                    >
                      Clear Filters
                    </button>
                  )}
                  <Link href="/main" className="px-5 py-3 bg-black text-white rounded-lg hover:opacity-90">
                    <i className="fas fa-shopping-bag mr-2" />
                    Start Shopping
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Stats */}
      <section className="px-4 sm:px-6 lg:px-8 xl:px-20 py-12 bg-gray-50 border-t border-gray-200">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-3 bg-primary rounded-full flex items-center justify-center">
              <i className="fas fa-user text-black text-2xl" />
            </div>
            <h3 className="text-lg font-bold text-black">Member Since</h3>
            <p className="text-gray-500">
              {new Date(userProfile.joinedDate).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
              })}
            </p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-3 bg-blue-100 rounded-full flex items-center justify-center">
              <i className="fas fa-shopping-bag text-blue-500 text-2xl" />
            </div>
            <h3 className="text-lg font-bold text-black">{userProfile.totalOrders} Orders</h3>
            <p className="text-gray-500">Total orders placed</p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-3 bg-green-100 rounded-full flex items-center justify-center">
              <i className="fas fa-rupee-sign text-green-500 text-2xl" />
            </div>
            <h3 className="text-lg font-bold text-black">
              Rs {userProfile.totalSpent.toLocaleString()}
            </h3>
            <p className="text-gray-500">Total amount spent</p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-3 bg-yellow-100 rounded-full flex items-center justify-center">
              <i className="fas fa-star text-yellow-500 text-2xl" />
            </div>
            <h3 className="text-lg font-bold text-black">{userProfile.loyaltyPoints} Points</h3>
            <p className="text-gray-500">Loyalty points earned</p>
          </div>
        </div>
      </section>
    </main>
  );
};

export default UserProfilePage;