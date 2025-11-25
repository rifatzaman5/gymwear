// POS Invoice Page
'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { POSOrder } from '../../types';
import { getPOSOrderById } from '../../services/posOrderService';
import { Printer, ArrowLeft } from 'lucide-react';

export default function InvoicePage() {
  const params = useParams();
  const orderId = params.id as string;

  const [order, setOrder] = useState<POSOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadOrder = async () => {
      try {
        setLoading(true);
        const data = await getPOSOrderById(orderId);
        setOrder(data);
      } catch (err) {
        setError('Failed to load order');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      loadOrder();
    }
  }, [orderId]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Loading invoice...</div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-red-500">{error || 'Order not found'}</div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      {/* Print Controls - Hidden when printing */}
      <div className="max-w-3xl mx-auto mb-4 px-4 print:hidden">
        <div className="flex justify-between items-center">
          <button
            onClick={() => window.close()}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Close
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            <Printer className="h-4 w-4" />
            Print Invoice
          </button>
        </div>
      </div>

      {/* Invoice */}
      <div className="max-w-3xl mx-auto bg-white shadow-lg rounded-lg overflow-hidden print:shadow-none print:rounded-none">
        {/* Header */}
        <div className="bg-gray-900 text-white p-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-bold">INVOICE</h1>
              <p className="text-gray-300 mt-1">#{order.orderNumber}</p>
            </div>
            <div className="text-right">
              <p className="font-semibold">GymWear</p>
              <p className="text-sm text-gray-300">Point of Sale</p>
            </div>
          </div>
        </div>

        {/* Order Info */}
        <div className="p-6 border-b">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Date</h3>
              <p className="text-gray-900">{formatDate(order.createdAt)}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Customer</h3>
              <p className="text-gray-900">
                {order.customer
                  ? `${order.customer.firstName} ${order.customer.lastName}`
                  : 'Walk-in Customer'
                }
              </p>
              {order.customer?.email && (
                <p className="text-sm text-gray-500">{order.customer.email}</p>
              )}
              {order.customer?.phone && (
                <p className="text-sm text-gray-500">{order.customer.phone}</p>
              )}
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Payment Method</h3>
              <p className="text-gray-900 capitalize">{order.paymentMethod}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Status</h3>
              <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                order.orderStatus === 'completed'
                  ? 'bg-green-100 text-green-800'
                  : order.orderStatus === 'refunded'
                  ? 'bg-red-100 text-red-800'
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {order.orderStatus.toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        {/* Items */}
        <div className="p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Order Items</h3>
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2 text-sm font-medium text-gray-500">Item</th>
                <th className="text-center py-2 text-sm font-medium text-gray-500">Qty</th>
                <th className="text-right py-2 text-sm font-medium text-gray-500">Price</th>
                <th className="text-right py-2 text-sm font-medium text-gray-500">Total</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, index) => (
                <tr key={index} className="border-b">
                  <td className="py-3">
                    <div className="font-medium text-gray-900">
                      {typeof item.product === 'object' ? item.product?.name : 'Product'}
                    </div>
                    {(item.color || item.size) && (
                      <div className="text-sm text-gray-500">
                        {[item.color, item.size].filter(Boolean).join(' / ')}
                      </div>
                    )}
                    {item.sku && (
                      <div className="text-xs text-gray-400">SKU: {item.sku}</div>
                    )}
                  </td>
                  <td className="py-3 text-center text-gray-900">{item.quantity}</td>
                  <td className="py-3 text-right text-gray-900">${item.price.toFixed(2)}</td>
                  <td className="py-3 text-right text-gray-900">
                    ${(item.price * item.quantity - (item.discount || 0)).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="p-6 bg-gray-50">
          <div className="space-y-2">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>${order.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Tax</span>
              <span>${order.tax.toFixed(2)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount</span>
                <span>-${order.discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t">
              <span>Total</span>
              <span>${order.total.toFixed(2)}</span>
            </div>
            {order.paymentMethod === 'cash' && order.cashAmount && (
              <>
                <div className="flex justify-between text-gray-600">
                  <span>Cash Received</span>
                  <span>${order.cashAmount.toFixed(2)}</span>
                </div>
                {order.changeGiven !== undefined && (
                  <div className="flex justify-between text-gray-600">
                    <span>Change</span>
                    <span>${order.changeGiven.toFixed(2)}</span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 text-center text-sm text-gray-500 border-t">
          <p>Thank you for your purchase!</p>
          {order.cashier && (
            <p className="mt-1">
              Served by: {order.cashier.firstName} {order.cashier.lastName}
            </p>
          )}
        </div>
      </div>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          body {
            background: white !important;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:shadow-none {
            box-shadow: none !important;
          }
          .print\\:rounded-none {
            border-radius: 0 !important;
          }
        }
      `}</style>
    </div>
  );
}
