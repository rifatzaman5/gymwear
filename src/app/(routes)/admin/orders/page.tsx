// src/app/(routes)/admin/orders/page.tsx
'use client';

import { useState } from 'react';
import OrdersTabs from './components/OrdersTabs';
import OrdersSearch from './components/OrdersSearch';
import OrdersTable from './components/OrdersTable';
import OrdersPagination from './components/OrdersPagination';
import OrderDetailsModal from './components/OrderDetailsModal';
import { Order, OrderStatus } from './types';

// Types are imported from './types'

const OrdersPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'processing' | 'delivered'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const ordersPerPage = 8;

  // Sample order data
  const [orders, setOrders] = useState<Order[]>([
    {
      id: 'ORD-2023-001',
      customer: {
        name: 'John Doe',
        email: 'john@example.com'
      },
      date: '2023-05-15',
      status: 'delivered',
      total: 149.97,
      items: [
        { id: '1', name: 'Performance Training Shorts', price: 49.99, quantity: 2, image: '/images/products/shorts.jpg' },
        { id: '2', name: 'Compression T-Shirt', price: 39.99, quantity: 1, image: '/images/products/shirt.jpg' }
      ],
      shippingAddress: '123 Main St, Anytown, CA 12345',
      paymentMethod: 'Credit Card'
    },
    // More sample orders...
  ]);

  // Derive status filter from active tab
  const statusFilter: OrderStatus | 'all' = activeTab === 'all' ? 'all' : activeTab;

  // Filter orders based on search and tab status
  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
      order.customer.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Pagination
  const indexOfLastOrder = currentPage * ordersPerPage;
  const indexOfFirstOrder = indexOfLastOrder - ordersPerPage;
  const currentOrders = filteredOrders.slice(indexOfFirstOrder, indexOfLastOrder);
  const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);

  // Get status color
  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'shipped': return 'bg-blue-100 text-blue-800';
      case 'processing': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Update order status
  const updateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
    setOrders(orders.map(order => 
      order.id === orderId ? { ...order, status: newStatus } : order
    ));
  };

  return (
    <div className="space-y-6 overflow-x-hidden">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
        <p className="mt-1 text-sm text-gray-500">Manage and track customer orders</p>
      </div>

      {/* Tabs */}
      <OrdersTabs
        tabs={[
          { key: 'all', label: 'All Orders', count: orders.length },
          { key: 'processing', label: 'In Processing', count: orders.filter(o => o.status === 'processing').length },
          { key: 'delivered', label: 'Delivered', count: orders.filter(o => o.status === 'delivered').length },
        ]}
        activeKey={activeTab}
        onChange={(key) => { setActiveTab(key as 'all' | 'processing' | 'delivered'); setCurrentPage(1); }}
      />

      {/* Search */}
      <OrdersSearch value={searchQuery} onChange={(v) => setSearchQuery(v)} />

      {/* Orders Table */}
      <OrdersTable
        orders={currentOrders}
        onView={(order) => setSelectedOrder(order)}
        onUpdateStatus={(id, status) => updateOrderStatus(id, status)}
        formatCurrency={formatCurrency}
        formatDate={formatDate}
        getStatusColor={getStatusColor}
      />

      {/* Pagination */}
      <OrdersPagination
        currentPage={currentPage}
        totalPages={totalPages}
        indexOfFirstOrder={indexOfFirstOrder}
        indexOfLastOrder={indexOfLastOrder}
        totalCount={filteredOrders.length}
        setCurrentPage={setCurrentPage}
      />

      {/* Order Details Modal */}
      <OrderDetailsModal
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        formatCurrency={formatCurrency}
        formatDate={formatDate}
        getStatusColor={getStatusColor}
      />
    </div>
  );
};

export default OrdersPage;