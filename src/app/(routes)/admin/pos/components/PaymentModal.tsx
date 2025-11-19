// Payment Modal Component
'use client';

import { useState } from 'react';
import { PaymentMethodType, POSCart, POSCustomer } from '../types';
import { X, CreditCard, Banknote, DollarSign } from 'lucide-react';

interface PaymentModalProps {
  isOpen: boolean;
  cart: POSCart;
  customer?: POSCustomer | null;
  onClose: () => void;
  onConfirm: (paymentMethod: PaymentMethodType, cashAmount?: number) => void;
}

export default function PaymentModal({
  isOpen,
  cart,
  customer,
  onClose,
  onConfirm,
}: PaymentModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('cash');
  const [cashReceived, setCashReceived] = useState<string>('');
  const [processing, setProcessing] = useState(false);

  if (!isOpen) return null;

  const cashAmount = parseFloat(cashReceived) || 0;
  const change = cashAmount - cart.total;
  const isValidCash = paymentMethod === 'cash' && cashAmount >= cart.total;
  const canProceed = paymentMethod === 'card' || isValidCash;

  const handleConfirm = async () => {
    if (!canProceed) return;

    setProcessing(true);
    try {
      await onConfirm(paymentMethod, paymentMethod === 'cash' ? cashAmount : undefined);
    } finally {
      setProcessing(false);
    }
  };

  const handleQuickCash = (amount: number) => {
    setCashReceived(amount.toString());
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-xl font-bold">Process Payment</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
            disabled={processing}
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6">
          {/* Order Summary */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="text-sm text-gray-600 mb-1">Total Amount</div>
            <div className="text-3xl font-bold text-gray-900">
              ${cart.total.toFixed(2)}
            </div>
            {customer && (
              <div className="text-sm text-gray-600 mt-2">
                Customer: {customer.firstName} {customer.lastName}
              </div>
            )}
          </div>

          {/* Payment Method Selection */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Payment Method
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setPaymentMethod('cash')}
                className={`p-4 rounded-lg border-2 transition-colors ${
                  paymentMethod === 'cash'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-300 hover:border-blue-300'
                }`}
              >
                <Banknote className="h-8 w-8 mx-auto mb-2 text-gray-700" />
                <div className="font-semibold">Cash</div>
              </button>
              <button
                onClick={() => setPaymentMethod('card')}
                className={`p-4 rounded-lg border-2 transition-colors ${
                  paymentMethod === 'card'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-300 hover:border-blue-300'
                }`}
              >
                <CreditCard className="h-8 w-8 mx-auto mb-2 text-gray-700" />
                <div className="font-semibold">Card</div>
              </button>
            </div>
          </div>

          {/* Cash Payment Details */}
          {paymentMethod === 'cash' && (
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Cash Received
              </label>
              <div className="relative mb-3">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="number"
                  value={cashReceived}
                  onChange={(e) => setCashReceived(e.target.value)}
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                  autoFocus
                />
              </div>

              {/* Quick Cash Buttons */}
              <div className="grid grid-cols-4 gap-2 mb-4">
                {[
                  cart.total,
                  Math.ceil(cart.total / 10) * 10,
                  Math.ceil(cart.total / 20) * 20,
                  Math.ceil(cart.total / 50) * 50,
                ].map((amount, index) => (
                  <button
                    key={index}
                    onClick={() => handleQuickCash(amount)}
                    className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
                  >
                    ${amount.toFixed(0)}
                  </button>
                ))}
              </div>

              {/* Change Calculation */}
              {cashAmount > 0 && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-green-700">Change Due:</span>
                    <span className="text-2xl font-bold text-green-700">
                      ${change >= 0 ? change.toFixed(2) : '0.00'}
                    </span>
                  </div>
                  {change < 0 && (
                    <div className="text-xs text-red-600 mt-2">
                      Insufficient cash received
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Card Payment Note */}
          {paymentMethod === 'card' && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                Card payment will be processed through Stripe. Customer will be redirected to complete the payment.
              </p>
            </div>
          )}

          {/* Confirm Button */}
          <button
            onClick={handleConfirm}
            disabled={!canProceed || processing}
            className={`w-full py-3 rounded-lg font-semibold transition-colors ${
              canProceed && !processing
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            {processing
              ? 'Processing...'
              : paymentMethod === 'cash'
              ? 'Complete Cash Payment'
              : 'Process Card Payment'}
          </button>
        </div>
      </div>
    </div>
  );
}
