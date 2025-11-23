// Sales History Component
'use client';

import { POSOrder } from '../types';
import { Receipt, Clock, Eye } from 'lucide-react';

interface SalesHistoryProps {
  orders: POSOrder[];
  onViewReceipt?: (order: POSOrder) => void;
  showDate?: boolean;
}

export default function SalesHistory({ orders, onViewReceipt, showDate = false }: SalesHistoryProps) {
  if (orders.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <Receipt className="h-12 w-12 mx-auto mb-2 text-gray-400" />
        <p>{showDate ? 'No sales found' : 'No sales today'}</p>
      </div>
    );
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    if (showDate) {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getPaymentBadge = (method: string) => {
    const badges = {
      cash: 'bg-green-100 text-green-800',
      card: 'bg-blue-100 text-blue-800',
      split: 'bg-purple-100 text-purple-800',
    };
    return badges[method as keyof typeof badges] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <div
          key={order._id}
          className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between mb-2">
            <div>
              <div className="font-semibold text-gray-900">
                Order #{order.orderNumber}
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                <Clock className="h-3 w-3" />
                <span>{formatTime(order.createdAt)}</span>
                {order.customer && (
                  <>
                    <span>•</span>
                    <span>
                      {order.customer.firstName} {order.customer.lastName}
                    </span>
                  </>
                )}
              </div>
            </div>
            <div className="text-right">
              <div className="font-bold text-gray-900">
                ${order.total.toFixed(2)}
              </div>
              <span
                className={`inline-block px-2 py-0.5 rounded text-xs font-medium mt-1 ${getPaymentBadge(
                  order.paymentMethod
                )}`}
              >
                {order.paymentMethod.toUpperCase()}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              {order.items.length} item(s)
            </div>
            <button
              onClick={() => window.open(`/admin/pos/invoice/${order._id}`, '_blank')}
              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="View Invoice"
            >
              <Eye className="h-4 w-4" />
            </button>
          </div>

          {onViewReceipt && (
            <button
              onClick={() => onViewReceipt(order)}
              className="mt-3 w-full bg-gray-100 text-gray-700 py-2 px-3 rounded text-sm font-medium hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
            >
              <Receipt className="h-4 w-4" />
              View Receipt
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
