"use client";
import React from "react";
import Image from "next/image";
import { FiPrinter, FiMail } from "react-icons/fi";
import { Order } from "../types";

interface OrderDetailsModalProps {
  order: Order | null;
  onClose: () => void;
  formatCurrency: (n: number) => string;
  formatDate: (iso: string) => string;
  getStatusColor: (s: Order["status"]) => string;
}

export default function OrderDetailsModal({ order, onClose, formatCurrency, formatDate, getStatusColor }: OrderDetailsModalProps) {
  if (!order) return null;
  return (
    <div className="fixed z-10 inset-0 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" aria-hidden="true">
          <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
        </div>
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="sm:flex sm:items-start">
              <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
                <h3 className="text-lg leading-6 font-medium text-gray-900">Order #{order.id}</h3>
                <div className="mt-2 grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Customer</h4>
                    <p className="mt-1 text-sm text-gray-900">{order.customer.name}</p>
                    <p className="mt-1 text-sm text-gray-500">{order.customer.email}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Order Date</h4>
                    <p className="mt-1 text-sm text-gray-900">{formatDate(order.date)}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Payment Method</h4>
                    <p className="mt-1 text-sm text-gray-900">{order.paymentMethod}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Order Status</h4>
                    <p className="mt-1 text-sm">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(order.status)}`}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                    </p>
                  </div>
                  <div className="sm:col-span-2">
                    <h4 className="text-sm font-medium text-gray-500">Shipping Address</h4>
                    <p className="mt-1 text-sm text-gray-900 whitespace-pre-line">{order.shippingAddress}</p>
                  </div>
                </div>

                <div className="mt-8">
                  <h4 className="text-sm font-medium text-gray-500">Order Items</h4>
                  <div className="mt-4 border-t border-gray-200">
                    <div className="flow-root">
                      <ul className="-my-6 divide-y divide-gray-200">
                        {order.items.map((item) => (
                          <li key={item.id} className="py-6 flex">
                            <div className="flex-shrink-0 w-24 h-24 border border-gray-200 rounded-md overflow-hidden">
                              <Image src={item.image} alt={item.name} width={100} height={100} className="w-full h-full object-center object-cover" />
                            </div>
                            <div className="ml-4 flex-1 flex flex-col">
                              <div>
                                <div className="flex justify-between text-base font-medium text-gray-900">
                                  <h3>{item.name}</h3>
                                  <p className="ml-4">{formatCurrency(item.price)}</p>
                                </div>
                                <p className="mt-1 text-sm text-gray-500">Qty: {item.quantity}</p>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="mt-6 border-t border-gray-200 pt-6">
                  <div className="flex justify-between text-base font-medium text-gray-900">
                    <p>Subtotal</p>
                    <p>{formatCurrency(order.total - 10)}</p>
                  </div>
                  <div className="flex justify-between text-base font-medium text-gray-900">
                    <p>Shipping</p>
                    <p>{formatCurrency(10)}</p>
                  </div>
                  <div className="mt-3 flex justify-between text-base font-medium text-gray-900 border-t border-gray-200 pt-4">
                    <p>Total</p>
                    <p>{formatCurrency(order.total)}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button type="button" className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:ml-3 sm:w-auto sm:text-sm" onClick={onClose}>
              Close
            </button>
            <button type="button" className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm">
              <FiPrinter className="-ml-1 mr-2 h-5 w-5" />
              Print Invoice
            </button>
            <button type="button" className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm">
              <FiMail className="-ml-1 mr-2 h-5 w-5" />
              Send Email
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
