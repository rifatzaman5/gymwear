"use client";

// src/app/(routes)/admin/AdminDashboardClient.tsx
import React from "react";
import { 
  FiTrendingUp, FiUsers, FiPackage, FiDollarSign,
  FiAlertCircle,
  FiClock, FiBarChart2
} from 'react-icons/fi';

const AdminDashboardClient = () => {
    // Stats Data
    const stats = [
      { name: 'Total Sales', value: '$24,780', icon: FiTrendingUp, change: '+12.5%', changeType: 'increase' },
      { name: 'Total Users', value: '1,458', icon: FiUsers, change: '+8.2%', changeType: 'increase' },
      { name: 'Products', value: '324', icon: FiPackage, change: '+5.1%', changeType: 'increase' },
      { name: 'Revenue', value: '$48,562', icon: FiDollarSign, change: '+18.3%', changeType: 'increase' },
    ];
  
    // Recent Orders
    const recentOrders = [
      { id: '#ORD-001', customer: 'John Doe', amount: '$129.99', status: 'Completed' },
      { id: '#ORD-002', customer: 'Jane Smith', amount: '$89.50', status: 'Processing' },
      { id: '#ORD-003', customer: 'Robert Johnson', amount: '$210.00', status: 'Shipped' },
    ];
  
    // Quick Stats
    const quickStats = [
      { name: 'Pending Orders', value: '12', icon: FiClock, color: 'text-yellow-500 bg-yellow-100' },
      { name: 'Low Stock Items', value: '8', icon: FiAlertCircle, color: 'text-red-500 bg-red-100' },
      { name: 'New Customers', value: '24', icon: FiUsers, color: 'text-blue-500 bg-blue-100' },
    ];
  
    return (
      <div className="space-y-6">
        <div className="flex flex-col justify-between md:flex-row md:items-center">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
          <div className="flex items-center mt-4 space-x-2 md:mt-0">
            <select className="px-3 py-2 text-sm text-gray-500 bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option>This Week</option>
              <option>This Month</option>
              <option>This Year</option>
            </select>
            <button className="flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">
              <FiBarChart2 className="w-4 h-4 mr-2" />
              Generate Report
            </button>
          </div>
        </div>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.name} className="p-5 bg-white rounded-lg shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">{stat.name}</p>
                  <div className="flex items-baseline">
                    <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                    <span className={`ml-2 text-sm font-medium ${stat.changeType === 'increase' ? 'text-green-600' : 'text-red-600'}`}>
                      {stat.change}
                    </span>
                  </div>
                </div>
                <div className="p-3 rounded-full bg-indigo-100 text-indigo-600">
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
            </div>
          ))}
        </div>
  
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Recent Orders */}
          <div className="lg:col-span-2">
            <div className="p-6 bg-white rounded-lg shadow">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-medium text-gray-900">Recent Orders</h2>
                <button className="text-sm text-indigo-600 hover:text-indigo-800">View All</button>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Order ID</th>
                      <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Customer</th>
                      <th className="px-6 py-3 text-xs font-medium tracking-wider text-right text-gray-500 uppercase">Amount</th>
                      <th className="px-6 py-3 text-xs font-medium tracking-wider text-right text-gray-500 uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {recentOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900 whitespace-nowrap">{order.id}</td>
                        <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">{order.customer}</td>
                        <td className="px-6 py-4 text-sm text-right text-gray-500 whitespace-nowrap">{order.amount}</td>
                        <td className="px-6 py-4 text-sm text-right whitespace-nowrap">
                          <span className={`inline-flex px-2 text-xs font-semibold leading-5 rounded-full ${
                            order.status === 'Completed' ? 'bg-green-100 text-green-800' :
                            order.status === 'Processing' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
  
          {/* Quick Stats */}
          <div className="space-y-6">
            <div className="p-6 bg-white rounded-lg shadow">
              <h2 className="mb-4 text-lg font-medium text-gray-900">Quick Stats</h2>
              <div className="space-y-3">
                {quickStats.map((stat) => (
                  <div key={stat.name} className="flex items-center p-3 bg-gray-50 rounded-lg">
                    <div className={`p-2 mr-3 rounded-full ${stat.color}`}>
                      <stat.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">{stat.name}</p>
                      <p className="text-lg font-semibold text-gray-900">{stat.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
  
            <div className="p-6 bg-white rounded-lg shadow">
              <h2 className="mb-4 text-lg font-medium text-gray-900">Recent Activity</h2>
              <div className="space-y-4">
                {[1, 2].map((item) => (
                  <div key={item} className="flex items-start">
                    <div className="flex-shrink-0 w-10 h-10 bg-gray-200 rounded-full"></div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-900">New order received</p>
                      <p className="text-xs text-gray-500">2 hours ago</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };
export default AdminDashboardClient;
